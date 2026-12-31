import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { streamOpenCodeChat, LlmError } from "@/lib/llm";
import type { ChatTurn } from "@/lib/mealEntry";
import { resolveInstantIntent } from "@/lib/miu/instant";
import { buildMiuMessages } from "@/lib/miu/server/prompt";
import { loadMiuContext } from "@/lib/miu/server/context";
import { checkMiuAskRateLimit } from "@/lib/miu/server/rateLimit";
import { answerInstantIntent } from "@/lib/miu/server/stats";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_TURNS = 10;
const MAX_HISTORY_CONTENT = 2000;

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

class AskValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AskValidationError";
  }
}

function parseHistory(raw: unknown): ChatTurn[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) {
    throw new AskValidationError("history must be an array");
  }
  const turns: ChatTurn[] = [];
  for (const item of raw.slice(-MAX_HISTORY_TURNS)) {
    if (!isRecord(item)) {
      throw new AskValidationError("history entries must be objects");
    }
    if (item.role !== "user" && item.role !== "assistant") {
      throw new AskValidationError("history role must be user or assistant");
    }
    if (typeof item.content !== "string") {
      throw new AskValidationError("history content must be a string");
    }
    const content = item.content.trim().slice(0, MAX_HISTORY_CONTENT);
    if (!content) continue;
    turns.push({ role: item.role, content });
  }
  return turns;
}

function parseBody(raw: unknown): { message: string; history: ChatTurn[] } {
  if (!isRecord(raw)) {
    throw new AskValidationError("Request body must be an object");
  }
  if (typeof raw.message !== "string" || !raw.message.trim()) {
    throw new AskValidationError("message is required");
  }
  const message = raw.message.trim();
  if (message.length > MAX_MESSAGE_LENGTH) {
    throw new AskValidationError(
      `message must be ${MAX_MESSAGE_LENGTH} characters or fewer`,
    );
  }
  return { message, history: parseHistory(raw.history) };
}

function textResponse(
  text: string,
  mode: "instant" | "llm",
): Response {
  return new Response(text, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Miu-Mode": mode,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

function mapLlmErrorStatus(error: unknown): { status: number; message: string } {
  if (error instanceof LlmError) {
    if (error.status === 429) {
      return { status: 429, message: error.message };
    }
    if (error.status === 504) {
      return { status: 504, message: "miu timed out answering — try again." };
    }
    if (error.status === 500) {
      return { status: 500, message: "miu is not configured" };
    }
  }
  return { status: 502, message: "Could not get an answer right now" };
}

export async function POST(request: NextRequest) {
  const startedAt = Date.now();
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      include: { preferences: true },
    });
    if (!user) return jsonError("User not found", 404);

    const body: unknown = await request.json().catch(() => {
      throw new AskValidationError("Invalid JSON body");
    });
    const { message, history } = parseBody(body);

    const limit = checkMiuAskRateLimit(user.id);
    if (!limit.ok) {
      logAppEvent({
        level: "warn",
        event: "miu.ask_rate_limited",
        scope: "api/miu/ask",
        message: "miu ask rate limit reached",
        userId: user.id,
        route: "/api/miu/ask",
        method: "POST",
        statusCode: 429,
        context: { retryAfter: limit.retryAfter },
      });
      return NextResponse.json(
        { error: "Too many questions — try again shortly" },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter ?? 60) } },
      );
    }

    const context = await loadMiuContext(user);
    const instant = resolveInstantIntent(message, context.todayKey);
    if (instant) {
      const answer = answerInstantIntent(instant, context);
      logAppEvent({
        level: "info",
        event: "miu.ask_answered",
        scope: "api/miu/ask",
        message: "Instant answer",
        userId: user.id,
        route: "/api/miu/ask",
        method: "POST",
        statusCode: 200,
        durationMs: Date.now() - startedAt,
        context: { mode: "instant", intent: instant.kind },
      });
      return textResponse(answer, "instant");
    }

    const messages = buildMiuMessages(context, history, message);
    const generator = streamOpenCodeChat(messages);
    let first: IteratorResult<string>;
    try {
      first = await generator.next();
    } catch (error) {
      const mapped = mapLlmErrorStatus(error);
      logAppEvent({
        level:
          mapped.status === 429 || mapped.status === 504 ? "warn" : "error",
        event: "miu.ask_llm_failed",
        scope: "api/miu/ask",
        message: "LLM answer failed",
        userId: user.id,
        route: "/api/miu/ask",
        method: "POST",
        statusCode: mapped.status,
        durationMs: Date.now() - startedAt,
      });
      return jsonError(mapped.message, mapped.status);
    }

    if (first.done) {
      return jsonError("miu returned an empty answer", 502);
    }

    logAppEvent({
      level: "info",
      event: "miu.ask_answered",
      scope: "api/miu/ask",
      message: "LLM answer streamed",
      userId: user.id,
      route: "/api/miu/ask",
      method: "POST",
      statusCode: 200,
      durationMs: Date.now() - startedAt,
      context: { mode: "llm", historyTurns: history.length },
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode(first.value));
        void (async () => {
          try {
            for await (const chunk of generator) {
              controller.enqueue(encoder.encode(chunk));
            }
            controller.close();
          } catch {
            controller.error(new Error("miu stream interrupted"));
          }
        })();
      },
      cancel() {
        void generator.return(undefined);
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Miu-Mode": "llm",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (error instanceof AskValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    logAppEvent({
      level: "error",
      event: "miu.ask_failed",
      scope: "api/miu/ask",
      message: "Request failed",
      error,
      route: "/api/miu/ask",
      method: "POST",
      statusCode: 500,
      durationMs: Date.now() - startedAt,
    });
    return jsonError("Failed to answer", 500);
  }
}
