import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import { logAppEvent } from "@/lib/appLogs";
import {
  buildFallbackRefineQuestions,
  generateRefineQuestions,
  LlmError,
  type RefineQuestion,
} from "@/lib/llm";
import { parseComposerDraft } from "@/lib/mealSearch";
import { ValidationError } from "@/lib/mealEntry";
import { computeTargets } from "@/lib/nutritionTargets";
import { checkParseRateLimit } from "@/lib/parseRateLimit";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const maxDuration = 25;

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
    if (!isRecord(body)) {
      throw new ValidationError("Request body must be an object");
    }
    if (!isRecord(body.draft)) {
      throw new ValidationError("draft must be an object");
    }
    const draft = parseComposerDraft(body.draft);

    const limit = checkParseRateLimit(user.id);
    if (!limit.ok) {
      logAppEvent({
        level: "warn",
        event: "meal.refine_rate_limited",
        scope: "api/meals/refine",
        message: "Meal refine rate limit reached",
        userId: user.id,
        route: "/api/meals/refine",
        method: "POST",
        statusCode: 429,
        context: { retryAfter: limit.retryAfter },
      });
      return jsonError("Too many requests", 429, {
        retryAfter: limit.retryAfter,
      });
    }

    const userContext = {
      goals: user.goals ?? null,
      dietPreferences: user.diet_preference ?? null,
      activityLevel: user.activityLevel ?? null,
      targets: computeTargets(user),
    };

    let questions: RefineQuestion[];
    let usedFallback = false;
    try {
      questions = await generateRefineQuestions(
        { draft, userContext },
        { timeoutMs: 15000 },
      );
    } catch (error) {
      if (error instanceof LlmError && error.status === 429) {
        logAppEvent({
          level: "warn",
          event: "meal.refine_llm_failed",
          scope: "api/meals/refine",
          message: "LLM refine question generation rate limited",
          userId: user.id,
          route: "/api/meals/refine",
          method: "POST",
          statusCode: 429,
          durationMs: Date.now() - startedAt,
          context: { reason: "rate_limited" },
        });
        return jsonError("Meal refine rate limited", 429);
      }
      const status = error instanceof LlmError ? error.status : 502;
      const reason =
        status === 504
          ? "timeout"
          : status === 500
            ? "not_configured"
            : "provider_error";
      questions = buildFallbackRefineQuestions(draft);
      usedFallback = true;
      logAppEvent({
        level: "warn",
        event: "meal.refine_fallback",
        scope: "api/meals/refine",
        message: "Refine questions fell back to defaults",
        userId: user.id,
        route: "/api/meals/refine",
        method: "POST",
        statusCode: 200,
        durationMs: Date.now() - startedAt,
        context: { reason, questionCount: questions.length },
      });
    }

    const finalQuestions = questions.slice(0, 4);
    if (!usedFallback) {
      logAppEvent({
        level: "info",
        event: "meal.refine_succeeded",
        scope: "api/meals/refine",
        message: "Refine questions generated",
        userId: user.id,
        route: "/api/meals/refine",
        method: "POST",
        statusCode: 200,
        durationMs: Date.now() - startedAt,
        context: { questionCount: finalQuestions.length },
      });
    }

    return NextResponse.json({ questions: finalQuestions });
  } catch (error) {
    if (error instanceof ValidationError) {
      return jsonError(error.message, 400);
    }
    if (error instanceof SyntaxError) {
      return jsonError("Invalid JSON body", 400);
    }
    logAppEvent({
      level: "error",
      event: "meal.refine_failed",
      scope: "api/meals/refine",
      message: "Request failed",
      error,
      route: "/api/meals/refine",
      method: "POST",
      statusCode: 500,
      durationMs: Date.now() - startedAt,
    });
    return jsonError("Failed to refine meal", 500);
  }
}
