import { formatNumber } from "../../format";
import type { MacroSnapshot } from "../../mealEntry";
import { formatMediumDate } from "../../format";
import {
  formatMiuDateLabel,
  formatMiuDuration,
  formatMiuWeight,
  MIU_SLOT_LABELS,
} from "../format";
import type { InstantIntent, InstantMacro } from "../instant";
import type { MiuContext, MiuMealSummary } from "./types";

const SLOT_ORDER: Record<MiuMealSummary["slot"], number> = {
  breakfast: 0,
  lunch: 1,
  snack: 2,
  dinner: 3,
};

function emptyMacros(): MacroSnapshot {
  return { calories: 0, protein: 0, carbs: 0, fat: 0 };
}

function sumMeals(meals: MiuMealSummary[]): MacroSnapshot {
  return meals.reduce<MacroSnapshot>(
    (totals, meal) => ({
      calories: totals.calories + meal.calories,
      protein: totals.protein + meal.protein,
      carbs: totals.carbs + meal.carbs,
      fat: totals.fat + meal.fat,
    }),
    emptyMacros(),
  );
}

function macroLabel(macro: InstantMacro): string {
  return macro === "protein" ? "Protein" : macro === "carbs" ? "Carbs" : "Fat";
}

function relativeWord(dateKey: string, todayKey: string): string {
  if (dateKey === todayKey) return "today";
  const label = formatMiuDateLabel(dateKey, todayKey);
  return label === "Yesterday" ? "yesterday" : label === "Tomorrow" ? "tomorrow" : label;
}

function loggedWhen(dateKey: string, todayKey: string): string {
  if (dateKey === todayKey) return "today";
  return `on ${formatMediumDate(dateKey)}`;
}

export function answerInstantIntent(
  intent: InstantIntent,
  ctx: MiuContext,
): string {
  const todayEntries = ctx.meals.filter((meal) => meal.date === ctx.todayKey);
  const eatenToday = todayEntries.filter((meal) => meal.completed);
  const plannedToday = todayEntries.filter((meal) => !meal.completed);
  const eatenTotals = sumMeals(eatenToday);
  const plannedKcal = sumMeals(plannedToday).calories;

  switch (intent.kind) {
    case "calories-left": {
      const target = ctx.targets.calories;
      const net = target - eatenTotals.calories;
      const plannedNote =
        plannedKcal > 0
          ? ` ${formatNumber(plannedKcal)} kcal is planned but not counted yet.`
          : "";
      if (net >= 0) {
        return `You have ${formatNumber(net)} kcal left today (${formatNumber(
          eatenTotals.calories,
        )} kcal eaten of ${formatNumber(target)} kcal).${plannedNote}`;
      }
      return `You are ${formatNumber(Math.abs(net))} kcal over your ${formatNumber(
        target,
      )} kcal target today (${formatNumber(eatenTotals.calories)} kcal eaten).${plannedNote}`;
    }

    case "calories-today": {
      const count = eatenToday.length;
      const net = ctx.targets.calories - eatenTotals.calories;
      const remaining =
        net >= 0
          ? ` ${formatNumber(net)} kcal left.`
          : ` ${formatNumber(Math.abs(net))} kcal over target.`;
      const plannedNote =
        plannedKcal > 0
          ? ` ${formatNumber(plannedKcal)} kcal planned.`
          : "";
      return `You've eaten ${formatNumber(eatenTotals.calories)} kcal today across ${count} ${
        count === 1 ? "meal" : "meals"
      } (target ${formatNumber(ctx.targets.calories)} kcal).${remaining}${plannedNote}`;
    }

    case "macros-today": {
      const parts: string[] = [
        `protein ${formatNumber(eatenTotals.protein)} g of ${formatNumber(ctx.targets.protein)} g`,
        `carbs ${formatNumber(eatenTotals.carbs)} g of ${formatNumber(ctx.targets.carbs)} g`,
        `fat ${formatNumber(eatenTotals.fat)} g of ${formatNumber(ctx.targets.fat)} g`,
      ];
      return `Today's macros: ${parts.join(" · ")}. (${formatNumber(
        eatenTotals.calories,
      )} kcal eaten of ${formatNumber(ctx.targets.calories)} kcal.)`;
    }

    case "macro-today": {
      const eaten = eatenTotals[intent.macro];
      const target = ctx.targets[intent.macro];
      const left = target - eaten;
      return left >= 0
        ? `${macroLabel(intent.macro)} today: ${formatNumber(eaten)} g of ${formatNumber(
            target,
          )} g (${formatNumber(left)} g left).`
        : `${macroLabel(intent.macro)} today: ${formatNumber(eaten)} g — ${formatNumber(
            Math.abs(left),
          )} g over your ${formatNumber(target)} g target.`;
    }

    case "targets": {
      const net = ctx.targets.calories - eatenTotals.calories;
      const remaining =
        net >= 0
          ? `${formatNumber(net)} kcal left today.`
          : `${formatNumber(Math.abs(net))} kcal over target today.`;
      return `Daily targets: ${formatNumber(ctx.targets.calories)} kcal · protein ${formatNumber(
        ctx.targets.protein,
      )} g · carbs ${formatNumber(ctx.targets.carbs)} g · fat ${formatNumber(
        ctx.targets.fat,
      )} g. ${remaining}`;
    }

    case "streak": {
      if (ctx.streakDays <= 0) {
        return "You don't have an active meal streak yet. Log at least one eaten meal today to start one.";
      }
      return `Your meal streak is ${ctx.streakDays} ${
        ctx.streakDays === 1 ? "day" : "days"
      } — consecutive days with at least one eaten meal.`;
    }

    case "weight": {
      const latest = ctx.weights[ctx.weights.length - 1];
      if (!latest) {
        if (ctx.profile.effectiveWeight != null) {
          return `No weight entries logged in the last 30 days. Your profile weight is ${formatMiuWeight(
            ctx.profile.effectiveWeight,
          )}.`;
        }
        return "No weight entries yet. Log one with \"weigh 82.4\" (add \"yesterday\" for a past day).";
      }
      const when = loggedWhen(latest.date, ctx.todayKey);
      const first = ctx.weights[0];
      const delta = latest.weight - first.weight;
      if (ctx.weights.length >= 2 && Math.abs(delta) >= 0.05) {
        const direction = delta < 0 ? "down" : "up";
        return `Your latest weight is ${formatMiuWeight(latest.weight)} (logged ${when}). That's ${direction} ${Math.abs(
          delta,
        ).toFixed(1)} kg over the last 30 days.`;
      }
      return `Your latest weight is ${formatMiuWeight(latest.weight)} (logged ${when}).`;
    }

    case "meals-on": {
      const label = formatMiuDateLabel(intent.dateKey, ctx.todayKey);
      const relative = relativeWord(intent.dateKey, ctx.todayKey);
      const meals = ctx.meals
        .filter(
          (meal) =>
            meal.date === intent.dateKey &&
            meal.completed &&
            (!intent.slot || meal.slot === intent.slot),
        )
        .sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot]);
      if (meals.length === 0) {
        return intent.slot
          ? `No ${intent.slot} logged for ${relative}.`
          : `No eaten meals logged for ${relative}.`;
      }
      const lines = meals.map((meal) =>
        intent.slot
          ? `- ${meal.title} — ${formatNumber(meal.calories)} kcal`
          : `- ${MIU_SLOT_LABELS[meal.slot]}: ${meal.title} — ${formatNumber(meal.calories)} kcal`,
      );
      const totals = sumMeals(meals);
      const heading = intent.slot
        ? `${MIU_SLOT_LABELS[intent.slot]} ${relative}:`
        : `${label} you ate:`;
      return `${heading}\n${lines.join("\n")}\nTotal: ${formatNumber(
        totals.calories,
      )} kcal · protein ${formatNumber(totals.protein)} g · carbs ${formatNumber(
        totals.carbs,
      )} g · fat ${formatNumber(totals.fat)} g.`;
    }

    case "planned-meals": {
      const label = relativeWord(intent.dateKey, ctx.todayKey);
      const planned = ctx.meals
        .filter((meal) => meal.date === intent.dateKey && !meal.completed)
        .sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot]);
      if (planned.length === 0) {
        return `Nothing planned for ${label} yet.`;
      }
      const lines = planned.map(
        (meal) =>
          `- ${MIU_SLOT_LABELS[meal.slot]}: ${meal.title} — ${formatNumber(
            meal.calories,
          )} kcal`,
      );
      const totals = sumMeals(planned);
      return `Planned for ${label}:\n${lines.join("\n")}\nTotal: ${formatNumber(
        totals.calories,
      )} kcal (not counted as eaten).`;
    }

    case "exercise-today": {
      const items = ctx.exercise.todayItems;
      const activities = ctx.exercise.activities.filter(
        (activity) => activity.date === ctx.todayKey,
      );
      const parts: string[] = [];
      if (items.length === 0) {
        parts.push("No workout is scheduled for today.");
      } else {
        const done = items.filter((item) => item.completed);
        const detail = items
          .map((item) => `${item.name} (${item.completed ? "done" : "pending"})`)
          .join(", ");
        parts.push(
          `Today's scheduled workout: ${done.length} of ${items.length} ${
            items.length === 1 ? "item" : "items"
          } done — ${detail}.`,
        );
      }
      if (activities.length > 0) {
        const minutes = activities.reduce(
          (sum, activity) => sum + activity.durationMinutes,
          0,
        );
        const detail = activities
          .map(
            (activity) =>
              `${activity.title} (${formatMiuDuration(activity.durationMinutes)})`,
          )
          .join(", ");
        parts.push(
          `Activities logged today: ${detail} — ${formatMiuDuration(minutes)} total.`,
        );
      } else {
        parts.push("No activities logged today.");
      }
      return parts.join(" ");
    }

    default:
      return "";
  }
}
