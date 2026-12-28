import {
  ACTIVITY_LEVELS,
  DIET_PREFERENCES,
  FITNESS_GOALS,
  SEX_OPTIONS,
  joinList,
  splitList,
} from "./profileOptions";

export interface ProfileUpdateData {
  name?: string | null;
  age?: number | null;
  weight?: number | null;
  height?: number | null;
  sex?: string | null;
  activityLevel?: string | null;
  goals?: string | null;
  diet_preference?: string | null;
  targetCalories?: number | null;
  targetProtein?: number | null;
  targetCarbs?: number | null;
  targetFat?: number | null;
}

const CUSTOM_TARGET_FIELDS = [
  {
    key: "targetCalories",
    label: "Calorie target",
    min: 500,
    max: 10000,
  },
  { key: "targetProtein", label: "Protein target", min: 1, max: 1000 },
  { key: "targetCarbs", label: "Carbs target", min: 1, max: 2000 },
  { key: "targetFat", label: "Fat target", min: 1, max: 500 },
] as const;

const CUSTOM_TARGET_GROUP_ERROR =
  "Set calories, protein, carbs and fat together, or clear all custom targets.";

function matchOption(
  value: string,
  options: readonly string[],
): string | null {
  const normalized = value.trim().toLowerCase();
  return options.find((option) => option.toLowerCase() === normalized) ?? null;
}

function parseNumberRange(
  value: unknown,
  min: number,
  max: number,
  integer: boolean,
): number | null | "invalid" {
  if (value === null || value === "") return null;
  if (typeof value !== "number" || !Number.isFinite(value)) return "invalid";
  if (integer && !Number.isInteger(value)) return "invalid";
  if (value < min || value > max) return "invalid";
  return value;
}

function parseListField(
  value: unknown,
  allowed: readonly string[],
  label: string,
):
  | { value: string | null; error?: never }
  | { value?: never; error: string } {
  if (value === null || value === "") return { value: null };
  const tokens =
    typeof value === "string"
      ? splitList(value)
      : Array.isArray(value) && value.every((item) => typeof item === "string")
        ? splitList(value.join(","))
        : null;

  if (!tokens) {
    return { error: `${label} must be a comma-separated list.` };
  }

  const canonical: string[] = [];
  for (const token of tokens) {
    const match = matchOption(token, allowed);
    if (!match) {
      return { error: `Unknown ${label.toLowerCase()}: ${token}` };
    }
    canonical.push(match);
  }

  const deduped = Array.from(new Set(canonical));
  if (
    allowed === DIET_PREFERENCES &&
    deduped.includes("None") &&
    deduped.length > 1
  ) {
    return { error: "None cannot be combined with other diet preferences." };
  }

  return { value: joinList(deduped) };
}

/**
 * Validate and normalize profile fields shared by `/api/user` (PATCH) and
 * `/api/users` (POST). Email is intentionally not mutated here; account email
 * is managed by Clerk and only checked for mismatch when `currentEmail` is set.
 */
export function parseProfileUpdate(
  body: Record<string, unknown>,
  options?: { currentEmail?: string | null },
): { data: ProfileUpdateData; errors: string[] } {
  const errors: string[] = [];
  const data: ProfileUpdateData = {};

  if (options && "email" in body && body.email !== options.currentEmail) {
    return {
      data,
      errors: [
        "Email is managed by your account. Use Manage Account to change it.",
      ],
    };
  }

  if ("name" in body) {
    if (body.name !== null && typeof body.name !== "string") {
      errors.push("Name must be text.");
    } else {
      const name = typeof body.name === "string" ? body.name.trim() : "";
      if (name.length > 80) {
        errors.push("Name must be 80 characters or fewer.");
      } else {
        data.name = name || null;
      }
    }
  }

  if ("age" in body) {
    const age = parseNumberRange(body.age, 1, 120, true);
    if (age === "invalid") {
      errors.push("Age must be a whole number between 1 and 120.");
    } else {
      data.age = age;
    }
  }

  if ("weight" in body) {
    const weight = parseNumberRange(body.weight, 1, 500, false);
    if (weight === "invalid") {
      errors.push("Weight must be between 1 and 500 kg.");
    } else {
      data.weight = weight;
    }
  }

  if ("height" in body) {
    const height = parseNumberRange(body.height, 50, 300, false);
    if (height === "invalid") {
      errors.push("Height must be between 50 and 300 cm.");
    } else {
      data.height = height;
    }
  }

  if ("sex" in body) {
    if (body.sex === null || body.sex === "") {
      data.sex = null;
    } else if (typeof body.sex !== "string") {
      errors.push("Sex must be one of: Male, Female, Other.");
    } else {
      const sex = matchOption(body.sex, SEX_OPTIONS);
      if (!sex) {
        errors.push("Sex must be one of: Male, Female, Other.");
      } else {
        data.sex = sex;
      }
    }
  }

  if ("activityLevel" in body) {
    if (body.activityLevel === null || body.activityLevel === "") {
      data.activityLevel = null;
    } else if (typeof body.activityLevel !== "string") {
      errors.push("Activity level is invalid.");
    } else {
      const activityLevel = matchOption(body.activityLevel, ACTIVITY_LEVELS);
      if (!activityLevel) {
        errors.push("Activity level is invalid.");
      } else {
        data.activityLevel = activityLevel;
      }
    }
  }

  if ("goals" in body) {
    const parsed = parseListField(body.goals, FITNESS_GOALS, "Fitness goal");
    if (parsed.error) {
      errors.push(parsed.error);
    } else {
      data.goals = parsed.value;
    }
  }

  if ("diet_preference" in body) {
    const parsed = parseListField(
      body.diet_preference,
      DIET_PREFERENCES,
      "Diet preference",
    );
    if (parsed.error) {
      errors.push(parsed.error);
    } else {
      data.diet_preference = parsed.value;
    }
  }

  const presentTargetFields = CUSTOM_TARGET_FIELDS.filter(
    (field) => field.key in body,
  );
  if (presentTargetFields.length > 0) {
    if (presentTargetFields.length !== CUSTOM_TARGET_FIELDS.length) {
      errors.push(CUSTOM_TARGET_GROUP_ERROR);
    } else {
      const parsed: Partial<Record<(typeof CUSTOM_TARGET_FIELDS)[number]["key"], number | null>> =
        {};
      let invalid = false;
      for (const field of CUSTOM_TARGET_FIELDS) {
        const value = parseNumberRange(
          body[field.key],
          field.min,
          field.max,
          true,
        );
        if (value === "invalid") {
          errors.push(
            `${field.label} must be a whole number between ${field.min} and ${field.max}.`,
          );
          invalid = true;
        } else {
          parsed[field.key] = value;
        }
      }
      if (!invalid) {
        const values = CUSTOM_TARGET_FIELDS.map(
          (field) => parsed[field.key] ?? null,
        );
        const filled = values.filter((value) => value !== null).length;
        if (filled !== 0 && filled !== CUSTOM_TARGET_FIELDS.length) {
          errors.push(CUSTOM_TARGET_GROUP_ERROR);
        } else {
          for (const field of CUSTOM_TARGET_FIELDS) {
            data[field.key] = parsed[field.key] ?? null;
          }
        }
      }
    }
  }

  return { data, errors };
}
