import { buildInitialDraft } from "../src/components/meals/useMealComposer";
import { addDays, toLocalDateKey } from "../src/lib/mealDate";

describe("composer smart default mode", () => {
  const today = toLocalDateKey(new Date());

  it("defaults today and past dates to eaten (completed: true)", () => {
    expect(buildInitialDraft(today, "lunch").completed).toBe(true);
    expect(buildInitialDraft(addDays(today, -1), "dinner").completed).toBe(
      true,
    );
  });

  it("defaults future dates to planned (completed: false)", () => {
    expect(buildInitialDraft(addDays(today, 1), "breakfast").completed).toBe(
      false,
    );
  });

  it("keeps the existing completed state when editing a draft", () => {
    const future = addDays(today, 2);
    const draft = buildInitialDraft(future, "snack", {
      title: "Planned snack",
      completed: false,
    });
    expect(draft.completed).toBe(false);
    const eaten = buildInitialDraft(today, "snack", {
      title: "Logged snack",
      completed: true,
    });
    expect(eaten.completed).toBe(true);
  });
});
