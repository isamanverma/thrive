const mockPrisma: Record<string, any> = {
  user: { findMany: jest.fn() },
  mealEntry: { findMany: jest.fn(), count: jest.fn() },
  exerciseCompletion: { count: jest.fn() },
  exerciseActivity: { count: jest.fn() },
  progress: { findMany: jest.fn(), findFirst: jest.fn() },
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

const mockCreateNotification = jest.fn();
const mockNotificationExists = jest.fn();
jest.mock("../src/lib/notifications", () => ({
  createNotification: (...args: unknown[]) => mockCreateNotification(...args),
  notificationExists: (...args: unknown[]) => mockNotificationExists(...args),
}));

const mockNotifyWeeklyRecapReady = jest.fn();
jest.mock("../src/lib/notificationTriggers", () => ({
  notifyWeeklyRecapReady: (...args: unknown[]) =>
    mockNotifyWeeklyRecapReady(...args),
}));

const mockSendWeeklyRecapEmail = jest.fn();
const mockSendMealReminderEmail = jest.fn();
const mockSendWeighInNudgeEmail = jest.fn();
jest.mock("../src/lib/email", () => ({
  sendWeeklyRecapEmail: (...args: unknown[]) =>
    mockSendWeeklyRecapEmail(...args),
  sendMealReminderEmail: (...args: unknown[]) =>
    mockSendMealReminderEmail(...args),
  sendWeighInNudgeEmail: (...args: unknown[]) =>
    mockSendWeighInNudgeEmail(...args),
}));

import { runHourlyJobs } from "../src/lib/cronJobs";

const baseUser = (overrides: Record<string, unknown> = {}) => ({
  id: "user-1",
  email: "person@example.com",
  name: "Sam",
  age: 30,
  weight: 80,
  height: 180,
  sex: "Male",
  activityLevel: "Moderately Active",
  goals: "Lose Weight",
  preferences: {
    timezone: "UTC",
    emailRecap: true,
    emailReminders: true,
  },
  ...overrides,
});

const emailable = { sent: true, providerId: "email-1" };

beforeEach(() => {
  jest.clearAllMocks();
  mockPrisma.user.findMany.mockResolvedValue([baseUser()]);
  mockPrisma.mealEntry.findMany.mockResolvedValue([]);
  mockPrisma.mealEntry.count.mockResolvedValue(0);
  mockPrisma.exerciseCompletion.count.mockResolvedValue(0);
  mockPrisma.exerciseActivity.count.mockResolvedValue(0);
  mockPrisma.progress.findMany.mockResolvedValue([]);
  mockPrisma.progress.findFirst.mockResolvedValue(null);
  mockCreateNotification.mockResolvedValue({ id: "n-1" });
  mockNotificationExists.mockResolvedValue(false);
  mockNotifyWeeklyRecapReady.mockResolvedValue(undefined);
  mockSendWeeklyRecapEmail.mockResolvedValue(emailable);
  mockSendMealReminderEmail.mockResolvedValue(emailable);
  mockSendWeighInNudgeEmail.mockResolvedValue(emailable);
});

describe("runHourlyJobs — weekly recap", () => {
  const monday8amUtc = new Date("2026-12-28T08:00:00.000Z"); // Monday

  it("builds previous-week stats and sends notification + email on Monday 08:00 local", async () => {
    mockPrisma.mealEntry.findMany.mockResolvedValueOnce([
      {
        date: "2026-12-26",
        macros: { calories: 2000, protein: 120, carbs: 200, fat: 60 },
      },
      {
        date: "2026-12-27",
        macros: { calories: 1600, protein: 100, carbs: 180, fat: 50 },
      },
      {
        date: "2026-12-28",
        macros: { calories: 500, protein: 30, carbs: 60, fat: 15 },
      },
    ]);
    mockPrisma.exerciseCompletion.count.mockResolvedValueOnce(2);
    mockPrisma.progress.findMany.mockResolvedValueOnce([
      { weight: 80, date: new Date("2026-12-22T00:00:00.000Z") },
      { weight: 79, date: new Date("2026-12-27T00:00:00.000Z") },
    ]);

    const summary = await runHourlyJobs(monday8amUtc);
    expect(summary).toMatchObject({
      usersScanned: 1,
      notificationsCreated: 1,
      emailsSent: 1,
      errors: 0,
    });
    expect(mockPrisma.user.findMany).toHaveBeenCalledWith({
      take: 201,
      orderBy: { createdAt: "asc" },
      include: { preferences: true },
    });
    expect(mockPrisma.exerciseCompletion.count).toHaveBeenCalledWith({
      where: {
        userId: "user-1",
        date: { gte: "2026-12-21", lte: "2026-12-27" },
      },
    });

    expect(mockNotifyWeeklyRecapReady).toHaveBeenCalledWith(
      "user-1",
      "2026-W53",
      expect.stringContaining("2 meals across 2 days"),
    );
    expect(mockNotifyWeeklyRecapReady.mock.calls[0][2]).toContain(
      "weight moved -1.0 kg",
    );
    expect(mockSendWeeklyRecapEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: "user-1",
        to: "person@example.com",
        name: "Sam",
        dedupeKey: "recap:2026-W53",
        recap: {
          name: "Sam",
          weekStart: "2026-12-21",
          weekEnd: "2026-12-27",
          mealsCompleted: 2,
          daysLogged: 2,
          avgCalories: 1800,
          workoutsCompleted: 2,
          weightChange: -1,
          streakDays: 3,
          calorieTarget: expect.any(Number),
        },
      }),
    );
  });

  it("does not send recap email when the toggle is off but still notifies in-app", async () => {
    mockPrisma.user.findMany.mockResolvedValueOnce([
      baseUser({
        preferences: {
          timezone: "UTC",
          emailRecap: false,
          emailReminders: true,
        },
      }),
    ]);
    await runHourlyJobs(monday8amUtc);
    expect(mockNotifyWeeklyRecapReady).toHaveBeenCalledTimes(1);
    expect(mockSendWeeklyRecapEmail).not.toHaveBeenCalled();
  });

  it("respects the user's timezone and local hour", async () => {
    mockPrisma.user.findMany.mockResolvedValue([
      baseUser({
        preferences: {
          timezone: "Asia/Kolkata",
          emailRecap: true,
          emailReminders: true,
        },
      }),
    ]);
    // 01:30Z = 07:00 IST, too early.
    await runHourlyJobs(new Date("2026-12-28T01:30:00.000Z"));
    expect(mockNotifyWeeklyRecapReady).not.toHaveBeenCalled();

    // 2026-12-28T02:30Z = Monday 08:00 in Asia/Kolkata.
    await runHourlyJobs(new Date("2026-12-28T02:30:00.000Z"));
    expect(mockNotifyWeeklyRecapReady).toHaveBeenCalledWith(
      "user-1",
      "2026-W53",
      expect.any(String),
    );
  });

  it("runs on later Monday hours for delayed schedulers, but skips when already notified", async () => {
    await runHourlyJobs(new Date("2026-12-28T09:00:00.000Z"));
    expect(mockNotifyWeeklyRecapReady).toHaveBeenCalledTimes(1);
    expect(mockSendWeeklyRecapEmail).toHaveBeenCalledTimes(1);

    mockNotifyWeeklyRecapReady.mockClear();
    mockSendWeeklyRecapEmail.mockClear();
    mockNotificationExists.mockResolvedValueOnce(true);
    await runHourlyJobs(new Date("2026-12-28T10:00:00.000Z"));
    expect(mockNotifyWeeklyRecapReady).not.toHaveBeenCalled();
    expect(mockSendWeeklyRecapEmail).not.toHaveBeenCalled();
  });
});

describe("runHourlyJobs — meal reminder", () => {
  const at7pmUtc = new Date("2026-12-28T19:00:00.000Z");

  it("skips when a completed meal exists today", async () => {
    mockPrisma.mealEntry.count.mockResolvedValueOnce(1);
    const summary = await runHourlyJobs(at7pmUtc);
    expect(summary.notificationsCreated).toBe(0);
    expect(mockCreateNotification).not.toHaveBeenCalled();
    expect(mockSendMealReminderEmail).not.toHaveBeenCalled();
  });

  it("names today's planned meal in notification + email", async () => {
    mockPrisma.mealEntry.findMany.mockResolvedValueOnce([
      { title: "Dal bowl", slot: "dinner", macros: { calories: 520 } },
    ]);
    const summary = await runHourlyJobs(at7pmUtc);
    expect(summary.notificationsCreated).toBe(1);
    expect(summary.emailsSent).toBe(1);
    expect(mockCreateNotification).toHaveBeenCalledWith({
      userId: "user-1",
      type: "reminder",
      title: "Dinner planned: 520 kcal",
      body: expect.stringContaining("Dal bowl"),
      href: "/dashboard/meal-plans",
      dedupeKey: "meal-reminder:2026-12-28",
    });
    expect(mockSendMealReminderEmail).toHaveBeenCalledWith({
      userId: "user-1",
      to: "person@example.com",
      name: "Sam",
      dateKey: "2026-12-28",
      plannedMeal: { title: "Dal bowl", calories: 520, slotLabel: "Dinner" },
    });
  });

  it("sends a generic reminder when nothing is planned and respects emailReminders off", async () => {
    mockPrisma.mealEntry.findMany.mockResolvedValueOnce([]);
    mockPrisma.user.findMany.mockResolvedValueOnce([
      baseUser({
        preferences: {
          timezone: "UTC",
          emailRecap: true,
          emailReminders: false,
        },
      }),
    ]);
    await runHourlyJobs(at7pmUtc);
    expect(mockCreateNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Did you log today's meals?",
        href: "/dashboard",
        dedupeKey: "meal-reminder:2026-12-28",
      }),
    );
    expect(mockSendMealReminderEmail).not.toHaveBeenCalled();
  });

  it("sends at 7pm and catches a delayed run later in the evening", async () => {
    mockPrisma.mealEntry.findMany.mockResolvedValue([]);
    await runHourlyJobs(new Date("2026-12-28T21:00:00.000Z"));
    expect(mockCreateNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        dedupeKey: "meal-reminder:2026-12-28",
      }),
    );
  });

  it("skips after the reminder notification already exists", async () => {
    mockNotificationExists.mockResolvedValueOnce(true);
    await runHourlyJobs(at7pmUtc);
    expect(mockPrisma.mealEntry.count).not.toHaveBeenCalled();
    expect(mockCreateNotification).not.toHaveBeenCalled();
    expect(mockSendMealReminderEmail).not.toHaveBeenCalled();
  });

  it("skips email for placeholder addresses but still creates the notification", async () => {
    mockPrisma.user.findMany.mockResolvedValueOnce([
      baseUser({ email: "clerk@placeholder.local" }),
    ]);
    await runHourlyJobs(at7pmUtc);
    expect(mockCreateNotification).toHaveBeenCalledTimes(1);
    expect(mockSendMealReminderEmail).not.toHaveBeenCalled();
  });
});

describe("runHourlyJobs — weigh-in nudge", () => {
  const sunday9amUtc = new Date("2026-12-27T09:00:00.000Z");

  it("notifies + emails when no weigh-in in the last 7 days", async () => {
    mockPrisma.progress.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ date: new Date("2026-12-01T00:00:00.000Z") });

    const summary = await runHourlyJobs(sunday9amUtc);
    expect(summary.notificationsCreated).toBe(1);
    expect(summary.emailsSent).toBe(1);
    expect(mockPrisma.progress.findFirst).toHaveBeenNthCalledWith(1, {
      where: {
        userId: "user-1",
        weight: { not: null },
        date: { gte: new Date("2026-12-21T00:00:00.000Z") },
      },
      orderBy: { date: "desc" },
      select: { date: true },
    });
    expect(mockCreateNotification).toHaveBeenCalledWith({
      userId: "user-1",
      type: "reminder",
      title: "Weekly weigh-in check",
      body: expect.stringContaining("No weigh-in in the last 7 days"),
      href: "/dashboard/progress-tracker",
      dedupeKey: "weigh-in:2026-W52",
    });
    expect(mockSendWeighInNudgeEmail).toHaveBeenCalledWith({
      userId: "user-1",
      to: "person@example.com",
      name: "Sam",
      lastWeighInDate: "2026-12-01",
      dedupeKey: "weigh-in:2026-W52",
    });
  });

  it("skips when a recent weigh-in exists or reminders email is off", async () => {
    mockPrisma.progress.findFirst.mockResolvedValueOnce({
      date: new Date("2026-12-24T00:00:00.000Z"),
    });
    await runHourlyJobs(sunday9amUtc);
    expect(mockCreateNotification).not.toHaveBeenCalled();
    expect(mockSendWeighInNudgeEmail).not.toHaveBeenCalled();

    mockPrisma.progress.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null);
    mockPrisma.user.findMany.mockResolvedValueOnce([
      baseUser({
        preferences: {
          timezone: "UTC",
          emailRecap: true,
          emailReminders: false,
        },
      }),
    ]);
    await runHourlyJobs(sunday9amUtc);
    expect(mockCreateNotification).toHaveBeenCalledTimes(1);
    expect(mockSendWeighInNudgeEmail).not.toHaveBeenCalled();
  });
});

describe("runHourlyJobs — resilience", () => {
  it("counts per-user errors without aborting the batch", async () => {
    mockPrisma.user.findMany.mockResolvedValueOnce([
      baseUser({ id: "bad" }),
      baseUser({ id: "good" }),
    ]);
    mockCreateNotification
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValueOnce({ id: "n-2" });

    const summary = await runHourlyJobs(new Date("2026-12-28T19:00:00.000Z"));
    expect(summary.usersScanned).toBe(2);
    expect(summary.errors).toBe(1);
    expect(summary.notificationsCreated).toBe(1);
  });
});
