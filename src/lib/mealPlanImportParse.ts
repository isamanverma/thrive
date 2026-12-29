import {
  MealPlanImportError,
  type ParsedImportPlan,
} from "./mealPlanImportSchema";
import { validateMealPlanImport } from "./mealPlanImportValidate";

function extractJsonValue(raw: string): unknown {
  let text = raw.replace(/^\uFEFF/, "").trim();
  if (!text) {
    throw new MealPlanImportError("Paste the JSON your AI returned.");
  }

  const fence = /```(?:json|JSON)?\s*([\s\S]*?)```/.exec(text);
  if (fence && fence[1].trim()) {
    text = fence[1].trim();
  }

  const firstObj = text.indexOf("{");
  const lastObj = text.lastIndexOf("}");
  if (firstObj > 0 || (firstObj === 0 && lastObj >= 0 && lastObj < text.length - 1)) {
    if (lastObj > firstObj) text = text.slice(firstObj, lastObj + 1);
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new MealPlanImportError(
      "That doesn't look like valid JSON. Ask your AI for the final JSON object again and paste the whole thing.",
    );
  }
}

/**
 * Parse and strictly validate a pasted Meal Plan Generator JSON response.
 * Schema: `{ planName, days: [Monday..Sunday] }` with meals using
 * `slot / title / ingredients / macros / assumptions`.
 */
export function parseMealPlanImport(rawText: string): ParsedImportPlan {
  const value = extractJsonValue(rawText);
  const result = validateMealPlanImport(value);
  if (!result.ok) {
    const [first, ...rest] = result.issues;
    const message =
      rest.length > 0
        ? `${first} (+${rest.length} more ${rest.length === 1 ? "issue" : "issues"})`
        : first;
    throw new MealPlanImportError(message, result.issues);
  }
  return result.plan;
}
