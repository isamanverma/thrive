import { logAppEvent } from "@/lib/appLogs";
import { NextRequest, NextResponse } from "next/server";

import { auth } from "@clerk/nextjs/server";
import { Prisma } from "@/generated/prisma";
import { addDays, slotAnchorTimestampUtc } from "@/lib/mealDate";
import {
  parseMealDraft,
  toMealEntryView,
  ValidationError,
  type MealDraft,
} from "@/lib/mealEntry";
import { MAX_IMPORT_DAYS, MAX_IMPORT_MEALS } from "@/lib/mealPlanImport";
import { prisma } from "@/lib/prisma";
import { invalidateUserCache } from "@/lib/redis";

export const dynamic = "force-dynamic";

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function duplicateKey(date: string, slot: string, title: string): string {
  return `${date}|${slot}|${title.trim().toLowerCase()}`;
}

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) return jsonError("Unauthorized", 401);

    const user = await prisma.user.findUnique({ where: { clerkId: userId } });
    if (!user) return jsonError("User not found", 404);

    const body: unknown = await request.json().catch(() => {
      throw new ValidationError("Invalid JSON body");
    });
    if (!isRecord(body) || !Array.isArray(body.meals)) {
      throw new ValidationError("meals must be an array");
    }
    if (body.meals.length === 0) {
      throw new ValidationError("meals must contain at least one meal");
    }
    if (body.meals.length > MAX_IMPORT_MEALS) {
      throw new ValidationError(
        `meals can contain at most ${MAX_IMPORT_MEALS} meals`,
      );
    }

    const drafts = body.meals.map((raw, index) => {
      try {
        return parseMealDraft(raw);
      } catch (error) {
        if (error instanceof ValidationError) {
          throw new ValidationError(`Meal ${index + 1}: ${error.message}`);
        }
        throw error;
      }
    });

    for (const [index, draft] of drafts.entries()) {
      if (draft.assumptions.length < 1 || draft.assumptions.length > 3) {
        throw new ValidationError(
          `Meal ${index + 1}: assumptions must contain 1 to 3 items`,
        );
      }
      if (
        draft.ingredients.some(
          (ingredient) => typeof ingredient.calories !== "number",
        )
      ) {
        throw new ValidationError(
          `Meal ${index + 1}: every ingredient needs a numeric calories value`,
        );
      }
    }

    const seenDaySlots = new Set<string>();
    for (const draft of drafts) {
      const daySlot = `${draft.date}|${draft.slot}`;
      if (seenDaySlots.has(daySlot)) {
        throw new ValidationError(
          `Duplicate ${draft.slot} slot on ${draft.date}`,
        );
      }
      seenDaySlots.add(daySlot);
    }

    const dates = drafts.map((draft) => draft.date);
    const distinctDates = Array.from(new Set(dates)).sort();
    if (distinctDates.length !== 1 && distinctDates.length !== MAX_IMPORT_DAYS) {
      throw new ValidationError(
        `An imported plan must cover either 1 day or ${MAX_IMPORT_DAYS} consecutive days`,
      );
    }
    if (distinctDates.length === MAX_IMPORT_DAYS) {
      for (let index = 1; index < distinctDates.length; index += 1) {
        if (distinctDates[index] !== addDays(distinctDates[index - 1], 1)) {
          throw new ValidationError(
            `An imported plan must cover either 1 day or ${MAX_IMPORT_DAYS} consecutive days`,
          );
        }
      }
    }

    const minDate = distinctDates[0];
    const maxDate = distinctDates[distinctDates.length - 1];

    const existing = await prisma.mealEntry.findMany({
      where: {
        userId: user.id,
        date: { gte: minDate, lte: maxDate },
      },
      select: { date: true, slot: true, title: true },
    });

    const seen = new Set(
      existing.map((entry) =>
        duplicateKey(entry.date, entry.slot, entry.title),
      ),
    );

    const toCreate: MealDraft[] = [];
    let skipped = 0;
    for (const draft of drafts) {
      const key = duplicateKey(draft.date, draft.slot, draft.title);
      if (seen.has(key)) {
        skipped += 1;
        continue;
      }
      seen.add(key);
      toCreate.push(draft);
    }

    if (toCreate.length === 0) {
      return NextResponse.json({ created: [], skipped });
    }

    // Imports always land as planned entries. Timestamp keeps the client's
    // local slot anchor so meals sort on the right day for the user.
    const created = await prisma.mealEntry.createManyAndReturn({
      data: toCreate.map((draft) => ({
        userId: user.id,
        date: draft.date,
        timestamp: draft.timestamp
          ? new Date(draft.timestamp)
          : slotAnchorTimestampUtc(draft.date, draft.slot),
        slot: draft.slot,
        title: draft.title,
        ingredients: draft.ingredients as unknown as Prisma.InputJsonValue,
        macros: draft.macros as unknown as Prisma.InputJsonValue,
        assumptions: draft.assumptions as unknown as Prisma.InputJsonValue,
        visualMode: "none",
        chatNote: draft.chatNote ?? null,
        sourceEntryId: null,
        completed: false,
      })),
    });

    await invalidateUserCache(user.id);
    logAppEvent({
      level: "info",
      event: "meals.imported",
      scope: "api/meals/import",
      message: "Meal plan imported",
      userId: user.id,
      route: "/api/meals/import",
      method: "POST",
      statusCode: 201,
      context: { created: created.length, skipped },
    });

    return NextResponse.json(
      { created: created.map(toMealEntryView), skipped },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ValidationError) {
      return jsonError(error.message, 400);
    }
    logAppEvent({
      level: "error",
      event: "meals.import_failed",
      scope: "api/meals/import",
      message: "POST failed",
      error,
      route: "/api/meals/import",
      method: "POST",
      statusCode: 500,
    });
    return jsonError("Failed to import meals", 500);
  }
}
