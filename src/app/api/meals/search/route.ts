import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

import { logAppEvent } from "@/lib/appLogs";
import { LlmError, updateMealFromSearch } from "@/lib/llm";
import {
  buildSearchQueries,
  parseComposerDraft,
  parseRefineAnswers,
} from "@/lib/mealSearch";
import { ValidationError } from "@/lib/mealEntry";
import { computeTargets } from "@/lib/nutritionTargets";
import { checkParseRateLimit } from "@/lib/parseRateLimit";
import { prisma } from "@/lib/prisma";
import {
  searchNutritionEvidence,
  type NutritionEvidence,
} from "@/lib/webSearch";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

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
    const answers = parseRefineAnswers(body.answers);

    const limit = checkParseRateLimit(user.id);
    if (!limit.ok) {
      logAppEvent({
        level: "warn",
        event: "meal.search_rate_limited",
        scope: "api/meals/search",
        message: "Meal search rate limit reached",
        userId: user.id,
        route: "/api/meals/search",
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

    const queries = buildSearchQueries(draft, answers);
    let evidence: NutritionEvidence[] = [];
    try {
      evidence = await searchNutritionEvidence(queries, { timeoutMs: 6000 });
    } catch {
      evidence = [];
    }

    let updated;
    try {
      updated = await updateMealFromSearch(
        {
          draft,
          answers,
          evidence,
          userContext,
        },
        { timeoutMs: 15000 },
      );
    } catch (llmError) {
      const llmStatus = llmError instanceof LlmError ? llmError.status : 502;
      const statusCode =
        llmStatus === 429 || llmStatus === 504 || llmStatus === 500
          ? llmStatus
          : 502;
      const reason =
        statusCode === 429
          ? "rate_limited"
          : statusCode === 504
            ? "timeout"
            : statusCode === 500
              ? "not_configured"
              : "provider_error";
      logAppEvent({
        level: statusCode === 429 || statusCode === 504 ? "warn" : "error",
        event: "meal.search_llm_failed",
        scope: "api/meals/search",
        message: "LLM meal search update failed",
        userId: user.id,
        route: "/api/meals/search",
        method: "POST",
        statusCode,
        durationMs: Date.now() - startedAt,
        context: {
          reason,
          queryCount: queries.length,
          evidenceCount: evidence.length,
        },
      });
      if (llmError instanceof LlmError) {
        if (llmError.status === 429) {
          return jsonError("Meal search rate limited", 429);
        }
        if (llmError.status === 504) {
          return jsonError("Meal search timed out", 504);
        }
        if (llmError.status === 500) {
          return jsonError("Meal search is not configured", 500);
        }
      }
      return jsonError("Could not update meal from search", 502);
    }

    const evidenceHasFacts = evidence.some(
      (entry) => Array.isArray(entry.facts) && entry.facts.length > 0,
    );
    const usedSearch =
      evidenceHasFacts && updated.usedSearch !== false;
    const sources = usedSearch ? updated.sources : [];
    logAppEvent({
      level: "info",
      event: "meal.search_succeeded",
      scope: "api/meals/search",
      message: "Meal updated from search",
      userId: user.id,
      route: "/api/meals/search",
      method: "POST",
      statusCode: 200,
      durationMs: Date.now() - startedAt,
      context: {
        queryCount: queries.length,
        evidenceCount: evidence.length,
        sourceCount: sources.length,
        usedSearch,
      },
    });

    return NextResponse.json({
      draft: updated.draft,
      sources,
      usedSearch,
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
      event: "meal.search_failed",
      scope: "api/meals/search",
      message: "Request failed",
      error,
      route: "/api/meals/search",
      method: "POST",
      statusCode: 500,
      durationMs: Date.now() - startedAt,
    });
    return jsonError("Failed to search meal", 500);
  }
}
