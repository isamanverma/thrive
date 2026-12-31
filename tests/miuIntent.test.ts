import {
  extractDatePhrase,
  inferSlotFromHour,
  parseActivityIntent,
  parseMealIntent,
  parseWeightIntent,
} from "../src/lib/miu/intent";

const TODAY = "2026-12-31"; // Thursday

describe("extractDatePhrase", () => {
  it("resolves relative days and removes the phrase", () => {
    expect(extractDatePhrase("2 eggs yesterday", TODAY)).toEqual({
      dateKey: "2026-12-30",
      rest: "2 eggs  ",
    });
    expect(extractDatePhrase("tomorrow paneer", TODAY)?.dateKey).toBe(
      "2027-01-01",
    );
    expect(extractDatePhrase("toast today", TODAY)?.dateKey).toBe(TODAY);
  });

  it("resolves on/last/next weekdays and trailing weekdays", () => {
    expect(extractDatePhrase("dal on Monday", TODAY)?.dateKey).toBe(
      "2026-12-28",
    );
    expect(extractDatePhrase("dal last friday", TODAY)?.dateKey).toBe(
      "2026-12-25",
    );
    expect(extractDatePhrase("paneer next monday", TODAY)?.dateKey).toBe(
      "2027-01-04",
    );
    expect(extractDatePhrase("2 eggs Monday", TODAY)?.dateKey).toBe(
      "2026-12-28",
    );
    expect(extractDatePhrase("Monday: dal", TODAY)?.dateKey).toBe(
      "2026-12-28",
    );
  });

  it("does not treat weekday-prefixed food as a date", () => {
    expect(extractDatePhrase("Sunday roast", TODAY)).toBeNull();
  });
});

describe("parseMealIntent", () => {
  it("defaults date to today and slot from the current hour", () => {
    const intent = parseMealIntent("2 eggs and toast", TODAY, 9);
    expect(intent).toMatchObject({
      text: "2 eggs and toast",
      dateKey: TODAY,
      slot: "breakfast",
      completed: true,
      modeExplicit: false,
      dateExplicit: false,
      slotExplicit: false,
    });
  });

  it("parses explicit log mode, slot, and relative date", () => {
    const intent = parseMealIntent(
      "log lunch yesterday: dal and rice",
      TODAY,
      20,
    );
    expect(intent).toMatchObject({
      text: "dal and rice",
      dateKey: "2026-12-30",
      slot: "lunch",
      completed: true,
      modeExplicit: true,
      dateExplicit: true,
      slotExplicit: true,
    });
  });

  it("plans future meals by default and strips plan/dinner/tomorrow", () => {
    const intent = parseMealIntent(
      "plan dinner tomorrow: paneer bowl",
      TODAY,
      9,
    );
    expect(intent).toMatchObject({
      text: "paneer bowl",
      dateKey: "2027-01-01",
      slot: "dinner",
      completed: false,
      modeExplicit: true,
    });
  });

  it("supports 'for breakfast', 'I ate', and weekday dates", () => {
    expect(parseMealIntent("2 eggs for breakfast", TODAY, 20)).toMatchObject({
      text: "2 eggs",
      slot: "breakfast",
    });
    expect(parseMealIntent("i ate dal on Monday", TODAY, 9)).toMatchObject({
      text: "dal",
      dateKey: "2026-12-28",
      completed: true,
    });
    expect(parseMealIntent("paneer bowl tomorrow", TODAY, 9)).toMatchObject({
      dateKey: "2027-01-01",
      completed: false,
    });
  });

  it("returns null when there is no food text", () => {
    expect(parseMealIntent("", TODAY, 9)).toBeNull();
    expect(parseMealIntent("log lunch yesterday", TODAY, 9)).toBeNull();
  });
});

describe("parseWeightIntent", () => {
  it("parses explicit weigh phrases and kg units", () => {
    expect(parseWeightIntent("weigh 82.4", TODAY)).toEqual({
      weight: 82.4,
      dateKey: TODAY,
    });
    expect(parseWeightIntent("82.4 kg yesterday", TODAY)).toEqual({
      weight: 82.4,
      dateKey: "2026-12-30",
    });
    expect(parseWeightIntent("i weigh 82 kg", TODAY)).toEqual({
      weight: 82,
      dateKey: TODAY,
    });
  });

  it("requires a cue unless bare numbers are allowed", () => {
    expect(parseWeightIntent("82.4", TODAY)).toBeNull();
    expect(
      parseWeightIntent("82.4", TODAY, { allowBareNumber: true }),
    ).toEqual({ weight: 82.4, dateKey: TODAY });
  });

  it("rejects future dates and out-of-range weights", () => {
    expect(parseWeightIntent("weigh 82.4 tomorrow", TODAY)).toBeNull();
    expect(parseWeightIntent("weigh 900", TODAY)).toBeNull();
    expect(parseWeightIntent("weigh 0", TODAY)).toBeNull();
  });
});

describe("parseActivityIntent", () => {
  it("parses duration, title, intensity, and date", () => {
    expect(parseActivityIntent("30 min run", TODAY)).toEqual({
      title: "Run",
      durationMinutes: 30,
      intensity: "moderate",
      dateKey: TODAY,
    });
    expect(
      parseActivityIntent("45 min light walk yesterday", TODAY),
    ).toEqual({
      title: "Walk",
      durationMinutes: 45,
      intensity: "light",
      dateKey: "2026-12-30",
    });
    expect(parseActivityIntent("log 1 hour yoga", TODAY)).toEqual({
      title: "Yoga",
      durationMinutes: 60,
      intensity: "moderate",
      dateKey: TODAY,
    });
    expect(parseActivityIntent("went for a 20 min jog", TODAY)).toEqual({
      title: "Jog",
      durationMinutes: 20,
      intensity: "moderate",
      dateKey: TODAY,
    });
  });

  it("rejects future dates and defaults to 30 moderate minutes", () => {
    expect(parseActivityIntent("30 min run tomorrow", TODAY)).toBeNull();
    expect(parseActivityIntent("gym", TODAY)).toEqual({
      title: "Gym",
      durationMinutes: 30,
      intensity: "moderate",
      dateKey: TODAY,
    });
  });
});

describe("slot inference", () => {
  it("infers meal slots from the hour", () => {
    expect(inferSlotFromHour(8)).toBe("breakfast");
    expect(inferSlotFromHour(12)).toBe("lunch");
    expect(inferSlotFromHour(16)).toBe("snack");
    expect(inferSlotFromHour(20)).toBe("dinner");
  });
});
