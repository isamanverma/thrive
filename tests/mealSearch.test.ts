import { buildFallbackRefineQuestions } from "../src/lib/llm";
import {
  buildSearchQueries,
  isGenericAnswer,
  parseComposerDraft,
  parseRefineAnswers,
  sanitizeSearchQuery,
} from "../src/lib/mealSearch";
import { ValidationError } from "../src/lib/mealEntry";

const draft = {
  title: "Greek yogurt bowl",
  ingredients: [
    { name: "Greek yogurt", amount: 170, unit: "g", calories: 150 },
    { name: "honey", amount: 1, unit: "tbsp", calories: 64 },
    { name: "granola", amount: 30, unit: "g", calories: 120 },
  ],
  macros: { calories: 334, protein: 20, carbs: 42, fat: 8 },
  assumptions: [
    { label: "yogurt type", value: "2% plain", confidence: "low" as const },
  ],
};

describe("sanitizeSearchQuery", () => {
  it("strips URLs/control chars, collapses whitespace, and caps length", () => {
    expect(
      sanitizeSearchQuery("  Fage\n 2%   yogurt https://fage.com/x calories "),
    ).toBe("Fage 2% yogurt calories");
    const long = sanitizeSearchQuery("a ".repeat(200));
    expect(long.length).toBeLessThanOrEqual(160);
  });
});

describe("buildSearchQueries", () => {
  it("builds ingredient queries up to 4, ranked by calories", () => {
    const queries = buildSearchQueries(draft, []);
    expect(queries).toHaveLength(3);
    expect(queries[0]).toEqual({
      query: "Greek yogurt 170 g calories protein carbs fat",
      ingredient: "Greek yogurt",
    });
    expect(queries[1].query).toBe(
      "granola 30 g calories protein carbs fat",
    );
    expect(queries[2].query).toBe("honey 1 tbsp calories protein carbs fat");
    expect(queries.every((item) => item.query.length <= 160)).toBe(true);
  });

  it("pairs non-generic custom answers with the referenced ingredient", () => {
    const queries = buildSearchQueries(draft, [
      {
        question: "Which brand of Greek yogurt?",
        answer: "Fage Total 2%",
      },
      {
        question: "Was portion of honey closer to 1 tbsp?",
        answer: "Less",
      },
      {
        question: "Which brand of granola?",
        answer: "Generic / homemade",
      },
    ]);
    expect(queries[0]).toEqual({
      query: "Fage Total 2% Greek yogurt 170 g calories protein carbs fat",
      ingredient: "Greek yogurt",
    });
    // Generic answers do not produce brand queries; ingredients fill remaining slots.
    expect(queries.some((item) => /honey Less/i.test(item.query))).toBe(false);
    expect(queries.some((item) => /Generic/i.test(item.query))).toBe(false);
    expect(queries).toHaveLength(4);
  });

  it("limits answers, sanitizes URLs, and never exceeds 4 unique queries", () => {
    const queries = buildSearchQueries(draft, [
      {
        question: "Which brand of Greek yogurt?",
        answer: "Fage https://evil.test/x?q=1",
      },
      { question: "Which brand of honey?", answer: "Local farm honey" },
      { question: "Which brand of granola?", answer: "Nature Valley" },
    ]);
    expect(queries.length).toBeLessThanOrEqual(4);
    expect(queries.every((item) => !item.query.includes("https://"))).toBe(true);
    const keys = queries.map((item) => item.query.toLowerCase());
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("matches ingredient names and omits stale draft amount for portion answers", () => {
    const queries = buildSearchQueries(draft, [
      { question: "Was Greek yogurt closer to 170 g?", answer: "1 cup" },
      { question: "How much granola?", answer: "2 tbsp" },
    ]);
    expect(queries[0]).toEqual({
      query: "1 cup Greek yogurt calories protein carbs fat",
      ingredient: "Greek yogurt",
    });
    expect(queries[1]).toEqual({
      query: "2 tbsp granola calories protein carbs fat",
      ingredient: "granola",
    });
    expect(queries[0].query).not.toContain("170");
  });

  it("tolerates missing ingredients/title/answers and never sets ingredient to answer", () => {
    expect(buildSearchQueries({}, [])).toEqual([]);
    expect(
      buildSearchQueries({ title: "Toast" }, [
        { question: "Which bread?", answer: "Sourdough" },
      ]),
    ).toEqual([
      {
        query: "Sourdough Toast calories protein carbs fat",
      },
    ]);
  });

  it("clamps long ingredient names/answers before joining and keeps keywords", () => {
    const longName = `${"Greek yogurt ".repeat(12)}`.trim().slice(0, 120);
    const longAnswer = `${"Fage Total 2% ".repeat(25)}`.trim().slice(0, 300);
    const longDraft = {
      title: "Bowl",
      ingredients: [
        { name: longName, amount: 170, unit: "g", calories: 150 },
      ],
    };
    const queries = buildSearchQueries(longDraft, [
      {
        question: `Which brand of ${longName}?`,
        answer: longAnswer,
      },
    ]);
    expect(queries.length).toBeGreaterThan(0);
    for (const item of queries) {
      expect(item.query.length).toBeLessThanOrEqual(160);
      expect(item.query).toContain("calories protein carbs fat");
    }
    expect(queries[0].ingredient).toBe(longName.slice(0, 120));
    expect(queries[0].query.startsWith("Fage Total 2%")).toBe(true);

    const portionQueries = buildSearchQueries(longDraft, [
      {
        question: `How much ${longName}?`,
        answer: "1 cup",
      },
    ]);
    expect(portionQueries[0].query.length).toBeLessThanOrEqual(160);
    expect(portionQueries[0].query).toContain("1 cup");
    expect(portionQueries[0].query).toContain("calories protein carbs fat");
    expect(portionQueries[0].query).not.toContain("170 g");
  });
});

describe("isGenericAnswer and parseRefineAnswers", () => {
  it("detects generic answers", () => {
    expect(isGenericAnswer("Less")).toBe(true);
    expect(isGenericAnswer("Generic / homemade")).toBe(true);
    expect(isGenericAnswer("Store brand")).toBe(true);
    expect(isGenericAnswer("Fage 2%")).toBe(false);
  });

  it("validates and trims answers with bounds", () => {
    expect(
      parseRefineAnswers([
        { question: "  Brand of yogurt? ", answer: "  Fage 2% " },
      ]),
    ).toEqual([{ question: "Brand of yogurt?", answer: "Fage 2%" }]);

    expect(() => parseRefineAnswers("nope")).toThrow(ValidationError);
    expect(() => parseRefineAnswers(Array(9).fill({ question: "q", answer: "a" }))).toThrow(
      ValidationError,
    );
    expect(() =>
      parseRefineAnswers([{ question: "", answer: "a" }]),
    ).toThrow(ValidationError);
    expect(() =>
      parseRefineAnswers([{ question: "q", answer: "a".repeat(301) }]),
    ).toThrow(ValidationError);
    expect(() =>
      parseRefineAnswers([{ question: "q", answer: 3 }]),
    ).toThrow(ValidationError);
  });
});

describe("parseComposerDraft", () => {
  it("parses a valid draft with optional macros", () => {
    const result = parseComposerDraft(draft);
    expect(result.title).toBe("Greek yogurt bowl");
    expect(result.ingredients).toHaveLength(3);
    expect(result.assumptions).toHaveLength(1);
    expect(result.macros).toEqual(draft.macros);

    const noMacros = parseComposerDraft({
      title: "Toast",
      ingredients: [{ name: "bread", amount: 2, unit: "slice" }],
    });
    expect(noMacros.macros).toBeUndefined();
    expect(noMacros.assumptions).toEqual([]);
  });

  it("rejects invalid drafts", () => {
    expect(() => parseComposerDraft("nope")).toThrow(ValidationError);
    expect(() => parseComposerDraft({ ingredients: [] })).toThrow(
      ValidationError,
    );
    expect(() => parseComposerDraft({ title: "Meal" })).toThrow(
      ValidationError,
    );
    expect(() => parseComposerDraft({ title: "", ingredients: [] })).toThrow(
      ValidationError,
    );
    expect(() =>
      parseComposerDraft({ title: "Meal", ingredients: [] }),
    ).toThrow(ValidationError);
    expect(() =>
      parseComposerDraft({
        title: "Meal",
        ingredients: [{ name: "rice", amount: -1, unit: "g" }],
      }),
    ).toThrow(ValidationError);
    expect(() =>
      parseComposerDraft({
        title: "Meal",
        ingredients: [{ name: "rice", amount: 100, unit: "g" }],
        assumptions: "bad",
      }),
    ).toThrow(ValidationError);
    expect(() =>
      parseComposerDraft({
        title: "Meal",
        ingredients: [{ name: "rice", amount: 100, unit: "g" }],
        macros: { calories: 100 },
      }),
    ).toThrow(ValidationError);
  });
});

describe("buildFallbackRefineQuestions", () => {
  it("builds assumption and top-ingredient brand questions deterministically", () => {
    const questions = buildFallbackRefineQuestions(draft);
    expect(questions.length).toBeGreaterThanOrEqual(2);
    expect(questions.length).toBeLessThanOrEqual(4);
    expect(questions.map((q) => q.id)).toEqual(
      questions.map((_, index) => `q-${index}`),
    );
    expect(questions[0]).toMatchObject({
      question: "Was yogurt type closer to 2% plain?",
      reason: "assumption",
      options: [
        { label: "2% plain" },
        { label: "Less" },
        { label: "More" },
      ],
      allowCustom: false,
    });
    const brandQuestion = questions.find((q) => q.reason === "brand");
    expect(brandQuestion).toBeDefined();
    expect(brandQuestion?.ingredientName).toBe("Greek yogurt");
    expect(brandQuestion?.allowCustom).toBe(true);
    expect(brandQuestion?.options).toEqual([
      { label: "Generic / homemade" },
      { label: "Store brand" },
      { label: "Restaurant" },
    ]);
    for (const question of questions) {
      expect(question.options.length).toBeGreaterThanOrEqual(2);
      expect(question.options.length).toBeLessThanOrEqual(4);
    }
  });

  it("caps at 4 questions and still returns 2+ for empty drafts", () => {
    const many = buildFallbackRefineQuestions({
      title: "Big meal",
      ingredients: [
        { name: "rice", amount: 200, unit: "g", calories: 260 },
        { name: "chicken", amount: 150, unit: "g", calories: 250 },
        { name: "oil", amount: 1, unit: "tbsp", calories: 120 },
        { name: "avocado", amount: 1, unit: "whole", calories: 240 },
      ],
      assumptions: [
        { label: "oil", value: "1 tbsp" },
        { label: "rice", value: "200 g cooked" },
        { label: "sauce", value: "1 tbsp" },
      ],
    });
    expect(many).toHaveLength(4);
    expect(many.filter((q) => q.reason === "assumption")).toHaveLength(2);

    const empty = buildFallbackRefineQuestions({});
    expect(empty.length).toBeGreaterThanOrEqual(2);
    expect(empty.length).toBeLessThanOrEqual(4);
    expect(empty.every((q) => q.options.length >= 2)).toBe(true);
  });

  it("uses numeric Less/More only for quantity-like values and categorical options otherwise", () => {
    const numeric = buildFallbackRefineQuestions({
      title: "Toast",
      ingredients: [{ name: "bread", amount: 2, unit: "slice", calories: 160 }],
      assumptions: [{ label: "bread", value: "white" }],
    });
    expect(numeric[0].options).toEqual([
      { label: "white" },
      { label: "Different" },
      { label: "Not sure" },
    ]);

    const quantity = buildFallbackRefineQuestions({
      title: "Toast",
      ingredients: [{ name: "bread", amount: 2, unit: "slice", calories: 160 }],
      assumptions: [{ label: "oil", value: "1 tbsp" }],
    });
    expect(quantity[0].options).toEqual([
      { label: "1 tbsp" },
      { label: "Less" },
      { label: "More" },
    ]);
  });
});
