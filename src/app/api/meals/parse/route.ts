import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import {
  countAssistantTurns,
  LlmError,
  MAX_CLARIFYING_TURNS,
  parseMealMessage,
  type ClarifyQuestion,
} from "@/lib/llm";
import { addDays, isDateKey, todayDateKey } from "@/lib/mealDate";
import {
  isSlot,
  parseMealPatch,
  toMealEntryView,
  ValidationError,
  type ChatTurn,
  type MealDraft,
  type Slot,
} from "@/lib/mealEntry";
import { computeTargets } from "@/lib/nutritionTargets";
import { checkParseRateLimit } from "@/lib/parseRateLimit";
import { prisma } from "@/lib/prisma";
import { logTelemetry } from "@/lib/telemetry";

export const dynamic = "force-dynamic";

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_TURNS = 20;
const RECENT_ENTRY_DAYS = 7;
const RECENT_ENTRY_LIMIT = 10;

interface ParsedBody {
  message: string;
  date: string;
  slot?: Slot;
  history: ChatTurn[];
  currentDraft?: Partial<MealDraft>;
}

function jsonError(
  message: string,
  status: number,
  extra?: Record<string, unknown>,
): NextResponse {
  return NextResponse.json({ error: message, ...extra }, { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const DRAFT_KEYS = [
  "date",
  "timestamp",
  "slot",
  "title",
  "ingredients",
  "macros",
  "assumptions",
  "visualUrl",
  "visualMode",
  "chatNote",
  "transcript",
  "sourceEntryId",
];

function parseHistory(raw: unknown): ChatTurn[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) {
    throw new ValidationError("history must be an array");
  }
  if (raw.length > MAX_HISTORY_TURNS) {
    throw new ValidationError("history has too many turns");
  }
  return raw.map((item, index) => {
    if (!isRecord(item)) {
      throw new ValidationError(`history[${index}] must be an object`);
    }
    if (item.role !== "user" && item.role !== "assistant") {
      throw new ValidationError(
        `history[${index}].role must be user or assistant`,
      );
    }
    if (
      typeof item.content !== "string" ||
      item.content.length > 4000
    ) {
      throw new ValidationError(
        `history[${index}].content must be a string up to 4000 chars`,
      );
    }
    return { role: item.role, content: item.content };
  });
}

function parseCurrentDraft(raw: unknown): Partial<MealDraft> | undefined {
  if (raw === undefined || raw === null) return undefined;
  if (!isRecord(raw)) {
    throw new ValidationError("currentDraft must be an object");
  }
  const filtered: Record<string, unknown> = {};
  for (const key of DRAFT_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(raw, key)) continue;
    const value = raw[key];
    if (value === undefined || value === null) continue;
    // The composer sends its initial draft with empty placeholders; skip them
    // so the LLM receives only meaningful context instead of failing validation.
    if (key === "title" && (typeof value !== "string" || !value.trim())) {
      continue;
    }
    if (
      key === "ingredients" &&
      Array.isArray(value) &&
      value.length === 0
    ) {
      continue;
    }
    if (
      (key === "assumptions" || key === "transcript") &&
      Array.isArray(value) &&
      value.length === 0
    ) {
      continue;
    }
    if (key === "chatNote" && typeof value === "string" && !value.trim()) {
      continue;
    }
    filtered[key] = value;
  }
  if (Object.keys(filtered).length === 0) return undefined;

  const patch = parseMealPatch(filtered);
  const draft: Partial<MealDraft> = {};
  if (patch.date !== undefined) draft.date = patch.date;
  if (patch.timestamp !== undefined) {
    draft.timestamp = patch.timestamp.toISOString();
  }
  if (patch.slot !== undefined) draft.slot = patch.slot;
  if (patch.title !== undefined) draft.title = patch.title;
  if (patch.ingredients !== undefined) draft.ingredients = patch.ingredients;
  if (patch.macros !== undefined) draft.macros = patch.macros;
  if (patch.assumptions !== undefined && patch.assumptions !== null) {
    draft.assumptions = patch.assumptions;
  }
  if (patch.visualMode !== undefined) draft.visualMode = patch.visualMode;
  if (patch.chatNote !== undefined && patch.chatNote !== null) {
    draft.chatNote = patch.chatNote;
  }
  if (patch.transcript !== undefined && patch.transcript !== null) {
    draft.transcript = patch.transcript;
  }
  if (patch.sourceEntryId !== undefined && patch.sourceEntryId !== null) {
    draft.sourceEntryId = patch.sourceEntryId;
  }
  return draft;
}

function parseRequestBody(raw: unknown): ParsedBody {
  if (!isRecord(raw)) {
    throw new ValidationError("Request body must be an object");
  }
  if (typeof raw.message !== "string" || !raw.message.trim()) {
    throw new ValidationError("message is required");
  }
  const message = raw.message.trim();
  if (message.length > MAX_MESSAGE_LENGTH) {
    throw new ValidationError(
      `message must be ${MAX_MESSAGE_LENGTH} characters or fewer`,
    );
  }

  let date = todayDateKey();
  if (raw.date !== undefined) {
    if (!isDateKey(raw.date)) {
      throw new ValidationError("date must be YYYY-MM-DD");
    }
    date = raw.date;
  }

  let slot: Slot | undefined;
  if (raw.slot !== undefined && raw.slot !== null) {
    if (!isSlot(raw.slot)) {
      throw new ValidationError(
        "slot must be breakfast, lunch, snack, or dinner",
      );
    }
    slot = raw.slot;
  }

  const history = parseHistory(raw.history);
  const currentDraft = parseCurrentDraft(raw.currentDraft);

  return { message, date, slot, history, currentDraft };
}

export async function POST(request: NextRequest) {
  const startedAt = Date.now();
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const body: unknown = await request.json().catch(() => {
      throw new ValidationError("Invalid JSON body");
    });
    const { message, date, slot, history, currentDraft } =
      parseRequestBody(body);

    const limit = checkParseRateLimit(user.id);
    if (!limit.ok) {
      logAppEvent({
        level: "warn",
        event: "meal.parse_rate_limited",
        scope: "api/meals/parse",
        message: "Meal parse rate limit reached",
        userId: user.id,
        route: "/api/meals/parse",
        method: "POST",
        statusCode: 429,
        context: { retryAfter: limit.retryAfter },
      });
      return jsonError("Too many requests", 429, {
        retryAfter: limit.retryAfter,
      });
    }

    const recentRows = await prisma.mealEntry.findMany({
      where: {
        userId: user.id,
        date: { gte: addDays(date, -RECENT_ENTRY_DAYS), lte: date },
      },
      orderBy: { timestamp: "desc" },
      take: RECENT_ENTRY_LIMIT,
    });
    const recentEntries = recentRows.map(toMealEntryView);

    let llmResult;
    try {
      llmResult = await parseMealMessage({
        message,
        date,
        slot,
        history,
        currentDraft: currentDraft ?? null,
        recentEntries,
        userContext: {
          goals: user.goals ?? null,
          dietPreferences: user.diet_preference ?? null,
          activityLevel: user.activityLevel ?? null,
          targets: computeTargets(user),
        },
      });
    } catch (llmError) {
      logTelemetry("meal_parse_failure", {
        message:
          llmError instanceof Error ? llmError.message : "Unknown LLM error",
      });
      const llmStatus = llmError instanceof LlmError ? llmError.status : 502;
      const statusCode =
        llmStatus === 429 || llmStatus === 504 || llmStatus === 500
          ? llmStatus
          : 502;
      logAppEvent({
        level: statusCode === 429 || statusCode === 504 ? "warn" : "error",
        event: "meal.parse_llm_failed",
        scope: "api/meals/parse",
        message: "LLM meal parse failed",
        userId: user.id,
        route: "/api/meals/parse",
        method: "POST",
        statusCode,
        durationMs: Date.now() - startedAt,
        context: {
          reason:
            statusCode === 429
              ? "rate_limited"
              : statusCode === 504
                ? "timeout"
                : statusCode === 500
                  ? "not_configured"
                  : "provider_error",
        },
      });
      if (llmError instanceof LlmError) {
        if (llmError.status === 429) {
          return jsonError(llmError.message, 429);
        }
        if (llmError.status === 504) {
          return jsonError("Meal parsing timed out", 504);
        }
        if (llmError.status === 500) {
          return jsonError("Meal parsing is not configured", 500);
        }
      }
      return jsonError("Could not parse meal", 502);
    }

    const turnCount = countAssistantTurns(history);
    const forceCommit = turnCount >= MAX_CLARIFYING_TURNS;
    const clarifyingQuestions: ClarifyQuestion[] = forceCommit
      ? []
      : llmResult.clarifyingQuestions;
    const readyToCommit = forceCommit ? true : llmResult.readyToCommit;

    const firstUserMessage =
      history.find((turn) => turn.role === "user")?.content ?? message;
    const transcript: ChatTurn[] = [
      ...history,
      { role: "user", content: message },
      ...(clarifyingQuestions.length > 0
        ? [
            {
              role: "assistant" as const,
              content: clarifyingQuestions
                .map((question) => question.question)
                .join(" "),
            },
          ]
        : []),
    ];

    const draft: MealDraft = {
      ...llmResult.draft,
      date,
      slot: llmResult.draft.slot ?? slot ?? "snack",
      visualMode: "none",
      chatNote: firstUserMessage,
      transcript,
    };

    // Only log the final parse turn; clarifying-question turns are routine UI
    // interaction and would multiply rows per meal.
    if (readyToCommit) {
      logAppEvent({
        level: "info",
        event: "meal.parse_succeeded",
        scope: "api/meals/parse",
        message: "Meal parsed",
        userId: user.id,
        route: "/api/meals/parse",
        method: "POST",
        statusCode: 200,
        durationMs: Date.now() - startedAt,
        context: {
          slot: draft.slot,
          questionCount: clarifyingQuestions.length,
          turnCount,
        },
      });
    }

    return NextResponse.json({
      draft,
      clarifyingQuestions,
      readyToCommit,
      turnCount,
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    logAppEvent({
      level: "error",
      event: "meal.parse_failed",
      scope: "api/meals/parse",
      message: "Request failed",
      error,
      route: "/api/meals/parse",
      method: "POST",
      statusCode: 500,
      durationMs: Date.now() - startedAt,
    });
    return jsonError("Failed to parse meal", 500);
  }
}
