import {
  parseMealDraft,
  parseMealPatch,
  ValidationError,
} from "../src/lib/mealEntry";

function validDraft() {
  return {
    date: "2026-12-26",
    slot: "breakfast",
    title: "Oats and banana",
    ingredients: [
      { name: "oats", amount: 40, unit: "g", calories: 150 },
      { name: "banana", amount: 1, unit: "medium", calories: 105 },
    ],
    macros: { calories: 350, protein: 12, carbs: 60, fat: 6 },
    assumptions: [{ label: "milk", value: "1 cup", confidence: "medium" }],
  };
}

function draftWith(overrides: Record<string, unknown> = {}) {
  return { ...validDraft(), ...overrides };
}

function expectValidationError(fn: () => unknown, message: string | RegExp) {
  expect(fn).toThrow(ValidationError);
  expect(fn).toThrow(message);
}

describe("mealEntry validation hardening", () => {
  describe("parseMealDraft", () => {
    it("accepts a valid draft with normal values", () => {
      const parsed = parseMealDraft(validDraft());

      expect(parsed.date).toBe("2026-12-26");
      expect(parsed.slot).toBe("breakfast");
      expect(parsed.title).toBe("Oats and banana");
      expect(parsed.ingredients).toHaveLength(2);
      expect(parsed.macros).toEqual({
        calories: 350,
        protein: 12,
        carbs: 60,
        fat: 6,
      });
      expect(parsed.assumptions).toEqual([
        { label: "milk", value: "1 cup", confidence: "medium" },
      ]);
    });

    it("accepts values exactly at the configured upper bounds", () => {
      const parsed = parseMealDraft(
        draftWith({
          ingredients: [
            {
              name: "a".repeat(120),
              amount: 100_000,
              unit: "u".repeat(40),
              calories: 100_000,
              note: "n".repeat(300),
            },
          ],
          macros: {
            calories: 1_000_000,
            protein: 1_000_000,
            carbs: 1_000_000,
            fat: 1_000_000,
          },
          assumptions: [
            { label: "l".repeat(120), value: "v".repeat(300), confidence: "high" },
          ],
          transcript: [{ role: "user", content: "c".repeat(4_000) }],
          chatNote: "x".repeat(2_000),
          sourceEntryId: "s".repeat(100),
        }),
      );

      expect(parsed.ingredients[0].name).toHaveLength(120);
      expect(parsed.ingredients[0].unit).toHaveLength(40);
      expect(parsed.ingredients[0].note).toHaveLength(300);
      expect(parsed.macros.calories).toBe(1_000_000);
      expect(parsed.assumptions[0].label).toHaveLength(120);
      expect(parsed.assumptions[0].value).toHaveLength(300);
      expect(parsed.transcript?.[0].content).toHaveLength(4_000);
      expect(parsed.chatNote).toHaveLength(2_000);
      expect(parsed.sourceEntryId).toHaveLength(100);
    });

    it("rejects oversized ingredient fields and amount", () => {
      expectValidationError(
        () =>
          parseMealDraft(
            draftWith({
              ingredients: [
                { name: "a".repeat(121), amount: 1, unit: "g" },
              ],
            }),
          ),
        "ingredients[0].name must be 120 characters or fewer",
      );

      expectValidationError(
        () =>
          parseMealDraft(
            draftWith({
              ingredients: [
                { name: "oats", amount: 1, unit: "u".repeat(41) },
              ],
            }),
          ),
        "ingredients[0].unit must be 40 characters or fewer",
      );

      expectValidationError(
        () =>
          parseMealDraft(
            draftWith({
              ingredients: [
                { name: "oats", amount: 1, unit: "g", note: "n".repeat(301) },
              ],
            }),
          ),
        "ingredients[0].note must be 300 characters or fewer",
      );

      expectValidationError(
        () =>
          parseMealDraft(
            draftWith({
              ingredients: [
                { name: "oats", amount: 100_001, unit: "g" },
              ],
            }),
          ),
        "ingredients[0].amount must be between 0 and 100000",
      );
    });

    it("accepts and rounds optional per-ingredient macros", () => {
      const parsed = parseMealDraft(
        draftWith({
          ingredients: [
            {
              name: "paneer",
              amount: 100,
              unit: "g",
              calories: 220,
              protein: 14.4,
              carbs: 4.2,
              fat: 16.6,
            },
            { name: "water", amount: 1, unit: "glass" },
          ],
        }),
      );

      expect(parsed.ingredients[0]).toEqual({
        name: "paneer",
        amount: 100,
        unit: "g",
        calories: 220,
        protein: 14,
        carbs: 4,
        fat: 17,
      });
      expect(parsed.ingredients[1]).toEqual({
        name: "water",
        amount: 1,
        unit: "glass",
      });
    });

    it("rejects invalid per-ingredient macros", () => {
      for (const field of ["protein", "carbs", "fat"] as const) {
        expectValidationError(
          () =>
            parseMealDraft(
              draftWith({
                ingredients: [
                  { name: "oats", amount: 40, unit: "g", [field]: -1 },
                ],
              }),
            ),
          `ingredients[0].${field} must be between 0 and 100000`,
        );
        expectValidationError(
          () =>
            parseMealDraft(
              draftWith({
                ingredients: [
                  {
                    name: "oats",
                    amount: 40,
                    unit: "g",
                    [field]: "bad",
                  },
                ],
              }),
            ),
          `ingredients[0].${field} must be between 0 and 100000`,
        );
      }
    });

    it("rejects oversized macros above 1,000,000", () => {
      expectValidationError(
        () =>
          parseMealDraft(
            draftWith({
              macros: {
                calories: 1_000_001,
                protein: 0,
                carbs: 0,
                fat: 0,
              },
            }),
          ),
        "macros.calories must be between 0 and 1000000",
      );
    });

    it("rejects too many and oversized assumptions", () => {
      const tooMany = Array.from({ length: 51 }, (_, index) => ({
        label: `label-${index}`,
        value: "value",
      }));
      expectValidationError(
        () => parseMealDraft(draftWith({ assumptions: tooMany })),
        "assumptions has too many items",
      );

      expectValidationError(
        () =>
          parseMealDraft(
            draftWith({
              assumptions: [{ label: "l".repeat(121), value: "v" }],
            }),
          ),
        "assumptions[0].label must be 120 characters or fewer",
      );

      expectValidationError(
        () =>
          parseMealDraft(
            draftWith({
              assumptions: [{ label: "label", value: "v".repeat(301) }],
            }),
          ),
        "assumptions[0].value must be 300 characters or fewer",
      );
    });

    it("rejects oversized transcripts and chatNote", () => {
      const tooManyTurns = Array.from({ length: 101 }, () => ({
        role: "user",
        content: "hi",
      }));
      expectValidationError(
        () => parseMealDraft(draftWith({ transcript: tooManyTurns })),
        "transcript has too many turns",
      );

      expectValidationError(
        () =>
          parseMealDraft(
            draftWith({
              transcript: [{ role: "user", content: "c".repeat(4_001) }],
            }),
          ),
        "transcript[0].content must be 4000 characters or fewer",
      );

      expectValidationError(
        () => parseMealDraft(draftWith({ chatNote: "x".repeat(2_001) })),
        "chatNote must be 2000 characters or fewer",
      );
    });

    it("rejects oversized sourceEntryId", () => {
      expectValidationError(
        () => parseMealDraft(draftWith({ sourceEntryId: "s".repeat(101) })),
        "sourceEntryId must be 100 characters or fewer",
      );
    });
  });

  describe("parseMealPatch", () => {
    it("accepts visualUrl null", () => {
      expect(parseMealPatch({ visualUrl: null })).toEqual({
        visualUrl: null,
      });
    });

    it("accepts a valid http(s) visualUrl and trims it", () => {
      expect(
        parseMealPatch({ visualUrl: "  https://example.com/meal.png  " }),
      ).toEqual({
        visualUrl: "https://example.com/meal.png",
      });

      expect(
        parseMealPatch({ visualUrl: "http://example.com/meal.png" }),
      ).toEqual({
        visualUrl: "http://example.com/meal.png",
      });
    });

    it("rejects invalid or non-http visualUrl values", () => {
      expectValidationError(
        () => parseMealPatch({ visualUrl: "not a url" }),
        "visualUrl must be a valid URL",
      );

      expectValidationError(
        () => parseMealPatch({ visualUrl: "ftp://example.com/meal.png" }),
        "visualUrl must use http or https",
      );

      expectValidationError(
        () => parseMealPatch({ visualUrl: "javascript:alert(1)" }),
        "visualUrl must use http or https",
      );
    });

    it("rejects oversized visualUrl", () => {
      expectValidationError(
        () =>
          parseMealPatch({
            visualUrl: `https://example.com/${"a".repeat(2_048)}`,
          }),
        "visualUrl must be 2048 characters or fewer",
      );
    });

    it("rejects oversized sourceEntryId", () => {
      expectValidationError(
        () => parseMealPatch({ sourceEntryId: "s".repeat(101) }),
        "sourceEntryId must be 100 characters or fewer",
      );
    });

    it("accepts planned completed flags and receipt reviewedAt", () => {
      expect(parseMealDraft(draftWith({ completed: false })).completed).toBe(
        false,
      );
      expect(
        parseMealDraft(draftWith({ reviewedAt: "2026-12-26T10:00:00.000Z" }))
          .reviewedAt,
      ).toBe("2026-12-26T10:00:00.000Z");
      expect(parseMealDraft(draftWith({ reviewedAt: null })).reviewedAt).toBeNull();
      expect(
        parseMealPatch({ reviewedAt: "2026-12-26T10:00:00.000Z" }).reviewedAt,
      ).toEqual(new Date("2026-12-26T10:00:00.000Z"));
      expect(parseMealPatch({ reviewedAt: null }).reviewedAt).toBeNull();
    });

    it("rejects non-boolean completed and invalid reviewedAt", () => {
      expectValidationError(
        () => parseMealDraft(draftWith({ completed: "false" })),
        "completed must be a boolean",
      );
      expectValidationError(
        () => parseMealDraft(draftWith({ reviewedAt: "yesterday" })),
        "timestamp must be a valid ISO date string",
      );
      expectValidationError(
        () => parseMealPatch({ reviewedAt: "yesterday" }),
        "timestamp must be a valid ISO date string",
      );
    });
  });
});
