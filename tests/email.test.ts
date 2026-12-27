const mockResendSend = jest.fn();
const mockResendConstructor = jest.fn();

jest.mock("resend", () => ({
  Resend: class MockResend {
    emails = { send: mockResendSend };
    constructor(apiKey: string) {
      mockResendConstructor(apiKey);
    }
  },
}));

const mockPrisma: Record<string, any> = {
  emailLog: {
    findUnique: jest.fn(),
    create: jest.fn(),
    updateMany: jest.fn(),
    deleteMany: jest.fn(),
  },
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

import { logger } from "../src/lib/logger";
import {
  renderMealReminderEmail,
  renderWeeklyRecapEmail,
  renderWeighInNudgeEmail,
  renderWelcomeEmail,
} from "../src/lib/emailTemplates";
import {
  sendEmail,
  sendMealReminderEmail,
  sendWeeklyRecapEmail,
  sendWeighInNudgeEmail,
  sendWelcomeEmail,
} from "../src/lib/email";

const originalEnv = { ...process.env };

beforeEach(() => {
  jest.clearAllMocks();
  process.env = {
    ...originalEnv,
    RESEND_API_KEY: "re_test_key",
    EMAIL_FROM: "Thrive <onboarding@resend.dev>",
    NEXT_PUBLIC_APP_URL: "https://thrive.example",
  };
  mockPrisma.emailLog.findUnique.mockResolvedValue(null);
  mockPrisma.emailLog.create.mockResolvedValue({ id: "log-1" });
  mockPrisma.emailLog.updateMany.mockResolvedValue({ count: 1 });
  mockPrisma.emailLog.deleteMany.mockResolvedValue({ count: 1 });
  mockResendSend.mockResolvedValue({
    data: { id: "email-1" },
    error: null,
  });
});

afterAll(() => {
  process.env = originalEnv;
});

describe("sendEmail", () => {
  const baseInput = {
    to: "person@example.com",
    subject: "Hello",
    html: "<p>Hello</p>",
    type: "welcome" as const,
    userId: "user-1",
    dedupeKey: "welcome",
  };

  it("skips without touching Resend when env is missing", async () => {
    delete process.env.RESEND_API_KEY;
    delete process.env.EMAIL_FROM;
    const result = await sendEmail(baseInput);
    expect(result).toEqual({ sent: false, skipped: "not_configured" });
    expect(mockResendConstructor).not.toHaveBeenCalled();
    expect(mockPrisma.emailLog.findUnique).not.toHaveBeenCalled();
    expect(mockResendSend).not.toHaveBeenCalled();
  });

  it("skips invalid recipients", async () => {
    const result = await sendEmail({ ...baseInput, to: "not-an-email" });
    expect(result).toEqual({ sent: false, skipped: "missing_recipient" });
    expect(mockPrisma.emailLog.findUnique).not.toHaveBeenCalled();
    expect(mockResendSend).not.toHaveBeenCalled();
  });

  it("dedupes existing send logs before calling Resend", async () => {
    mockPrisma.emailLog.findUnique.mockResolvedValueOnce({ id: "log-existing" });
    const result = await sendEmail(baseInput);
    expect(result).toEqual({ sent: false, skipped: "duplicate" });
    expect(mockPrisma.emailLog.findUnique).toHaveBeenCalledWith({
      where: {
        userId_type_dedupeKey: {
          userId: "user-1",
          type: "welcome",
          dedupeKey: "welcome",
        },
      },
      select: { id: true },
    });
    expect(mockPrisma.emailLog.create).not.toHaveBeenCalled();
    expect(mockResendSend).not.toHaveBeenCalled();
  });

  it("logs, sends through Resend, and stores the provider id", async () => {
    const result = await sendEmail(baseInput);
    expect(result).toEqual({ sent: true, providerId: "email-1" });
    expect(mockPrisma.emailLog.create).toHaveBeenCalledWith({
      data: { userId: "user-1", type: "welcome", dedupeKey: "welcome" },
      select: { id: true },
    });
    expect(mockResendConstructor).toHaveBeenCalledWith("re_test_key");
    expect(mockResendSend).toHaveBeenCalledWith({
      from: "Thrive <onboarding@resend.dev>",
      to: "person@example.com",
      subject: "Hello",
      html: "<p>Hello</p>",
    });
    expect(mockPrisma.emailLog.updateMany).toHaveBeenCalledWith({
      where: { id: "log-1" },
      data: { providerId: "email-1" },
    });
  });

  it("handles duplicate unique races and provider errors without throwing", async () => {
    mockPrisma.emailLog.create.mockRejectedValueOnce({ code: "P2002" });
    expect(await sendEmail(baseInput)).toEqual({
      sent: false,
      skipped: "duplicate",
    });

    const warnSpy = jest.spyOn(logger, "warn");
    mockResendSend.mockResolvedValueOnce({
      data: null,
      error: { message: "Recipient person@example.com rejected" },
    });
    const failed = await sendEmail(baseInput);
    expect(failed).toEqual({ sent: false, skipped: "error" });
    expect(mockPrisma.emailLog.deleteMany).toHaveBeenCalledWith({
      where: { id: "log-1" },
    });
    const loggedText = warnSpy.mock.calls
      .map((call) => String(call[2] ?? ""))
      .join(" ");
    expect(loggedText).not.toContain("person@example.com");
    warnSpy.mockRestore();
  });
});

describe("email helpers", () => {
  it("sends typed emails with stable dedupe keys", async () => {
    await sendWelcomeEmail({
      userId: "user-1",
      to: "person@example.com",
      name: "Sam",
    });
    await sendWeeklyRecapEmail({
      userId: "user-1",
      to: "person@example.com",
      name: "Sam",
      dedupeKey: "recap:2026-W53",
      recap: {
        weekStart: "2026-12-21",
        weekEnd: "2026-12-27",
        mealsCompleted: 12,
        daysLogged: 6,
        avgCalories: 1850,
        calorieTarget: 2100,
        workoutsCompleted: 3,
        weightChange: -0.8,
        streakDays: 5,
      },
    });
    await sendMealReminderEmail({
      userId: "user-1",
      to: "person@example.com",
      name: "Sam",
      dateKey: "2026-12-27",
      plannedMeal: { title: "Dal bowl", calories: 520, slotLabel: "Dinner" },
    });
    await sendWeighInNudgeEmail({
      userId: "user-1",
      to: "person@example.com",
      name: "Sam",
      lastWeighInDate: "2026-12-10",
      dedupeKey: "weigh-in:2026-W53",
    });

    expect(mockPrisma.emailLog.create.mock.calls.map((call: any) => call[0].data)).toEqual([
      { userId: "user-1", type: "welcome", dedupeKey: "welcome" },
      { userId: "user-1", type: "weekly_recap", dedupeKey: "recap:2026-W53" },
      {
        userId: "user-1",
        type: "meal_reminder",
        dedupeKey: "meal-reminder:2026-12-27",
      },
      {
        userId: "user-1",
        type: "weigh_in_nudge",
        dedupeKey: "weigh-in:2026-W53",
      },
    ]);
    expect(mockResendSend).toHaveBeenCalledTimes(4);
    const reminders = mockResendSend.mock.calls[2][0];
    expect(reminders.subject).toContain("Dinner planned: Dal bowl");
    expect(reminders.html).toContain("/dashboard/meal-plans");
  });
});

describe("email templates", () => {
  it("renders welcome email with escaped name, mascot, logo and settings link", () => {
    const email = renderWelcomeEmail({ name: "A <b> & Co" });
    expect(email.subject).toBe("Welcome to Thrive");
    expect(email.html).toContain("Hi A &lt;b&gt; &amp; Co,");
    expect(email.html).not.toContain("<b>");
    expect(email.html).toContain("https://thrive.example/email/logo.png");
    expect(email.html).toContain("https://thrive.example/email/mascot.png");
    expect(email.html).toContain("https://thrive.example/dashboard/settings");
  });

  it("renders weekly recap stats and weight change variants", () => {
    const recap = {
      weekStart: "2026-12-21",
      weekEnd: "2026-12-27",
      mealsCompleted: 12,
      daysLogged: 6,
      avgCalories: 1850,
      calorieTarget: 2100,
      workoutsCompleted: 3,
      weightChange: -0.8,
      streakDays: 5,
    };
    const email = renderWeeklyRecapEmail(recap);
    expect(email.subject).toBe("Your Thrive week: 12 meals, 3 workouts");
    expect(email.html).toContain("2026-12-21");
    expect(email.html).toContain("-0.8 kg");
    expect(email.html).toContain("1850 kcal / target 2100 kcal");
    expect(email.html).toContain("/dashboard/progress-tracker");
    expect(renderWeeklyRecapEmail({ ...recap, weightChange: null }).html).toContain(
      "No weigh-ins yet",
    );
  });

  it("renders planned meal reminder with escaped title and clean subject", () => {
    const email = renderMealReminderEmail({
      name: "Sam",
      dateKey: "2026-12-27",
      plannedMeal: {
        title: "Dinner <script>\nnext line",
        calories: 520,
        slotLabel: "Dinner",
      },
    });
    expect(email.subject).toBe("Dinner planned: Dinner <script> next line");
    expect(email.subject).not.toContain("\n");
    expect(email.html).toContain("Dinner &lt;script&gt;");
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("~520 kcal");
    expect(email.html).toContain("/dashboard/meal-plans");

    const noPlan = renderMealReminderEmail({
      dateKey: "2026-12-27",
      plannedMeal: null,
    });
    expect(noPlan.subject).toBe("Did you log your meal today?");
    expect(noPlan.html).toContain("/dashboard");
  });

  it("renders weigh-in nudge and escapes dynamic dates", () => {
    const email = renderWeighInNudgeEmail({
      name: "Sam",
      lastWeighInDate: "2026-12-10<script>",
    });
    expect(email.subject).toBe("Weekly weigh-in check");
    expect(email.html).toContain("2026-12-10&lt;script&gt;");
    expect(email.html).toContain("/dashboard/progress-tracker");
  });
});
