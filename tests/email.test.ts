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
    mockPrisma.emailLog.findUnique.mockResolvedValueOnce({
      id: "log-existing",
    });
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

    expect(
      mockPrisma.emailLog.create.mock.calls.map((call: any) => call[0].data),
    ).toEqual([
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
  const appUrl = "https://thrive.example";

  function expectEmailBasics(html: string) {
    expect(html).toContain('role="presentation"');
    expect(html).toContain('name="color-scheme" content="light"');
    expect(html).toContain("max-width:600px");
    expect(html).toContain(`${appUrl}/dashboard/settings`);
    expect(html).toContain("Manage email preferences");
    expect(html).toContain(`${appUrl}/email/logo.png`);
    expect(html).not.toContain(`${appUrl}/email/mascot.png`);
    expect(html).not.toMatch(/<link\b/i);
    expect(html).not.toMatch(/@import/i);
    expect(html).not.toContain("fonts.googleapis");
    const images = html.match(/<img\b[^>]*>/g) ?? [];
    expect(images.length).toBeGreaterThanOrEqual(3);
    for (const image of images) {
      expect(image).toMatch(/\swidth="\d+"/);
      expect(image).toMatch(/\sheight="\d+"/);
      expect(image).toContain(`src="${appUrl}/email/`);
    }
  }

  it("renders welcome email with escaped name, editorial mascots and settings link", () => {
    const email = renderWelcomeEmail({ name: "A <b> & Co" });
    expect(email.subject).toBe("Welcome to Thrive");
    expect(email.html).toContain("Hi A &lt;b&gt; &amp; Co,");
    expect(email.html).not.toContain("<b>");
    expect(email.html).toContain("Welcome to Thrive.");
    expect(email.html).toContain(`${appUrl}/email/mascots/saying-hello.png`);
    expect(email.html).toContain(
      `${appUrl}/email/mascots/juggling-vegetables.png`,
    );
    expect(email.html).toContain(`${appUrl}/email/mascots/loving-avocado.png`);
    expect(email.html).toContain(`${appUrl}/dashboard`);
    expect(email.html).toContain("Log your first meal");
    expect(email.html).toContain("Set your targets");
    expect(email.html).not.toContain("<script>");
    expectEmailBasics(email.html);

    const anonymous = renderWelcomeEmail();
    expect(anonymous.html).toContain("Hi there,");
    expectEmailBasics(anonymous.html);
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
    expect(email.html).toContain("2026-12-27");
    expect(email.html).toContain("-0.8 kg");
    expect(email.html).toContain("1850");
    expect(email.html).toContain("Target");
    expect(email.html).toContain("2100 kcal");
    expect(email.html).toContain("Meals logged");
    expect(email.html).toContain("Days logged");
    expect(email.html).toContain("Workouts");
    expect(email.html).toContain("Day streak");
    expect(email.html).toContain("Weight change");
    expect(email.html).toContain(`${appUrl}/dashboard/progress-tracker`);
    expect(email.html).toContain(`${appUrl}/email/mascots/running-happy.png`);
    expect(email.html).toContain(`${appUrl}/email/mascots/thumbs-up.png`);
    expect(email.html).toContain(`${appUrl}/email/mascots/relaxing-coffee.png`);
    expectEmailBasics(email.html);

    const noWeight = renderWeeklyRecapEmail({ ...recap, weightChange: null });
    expect(noWeight.html).toContain("No weigh-ins yet");
    expectEmailBasics(noWeight.html);

    const gained = renderWeeklyRecapEmail({ ...recap, weightChange: 0.4 });
    expect(gained.html).toContain("+0.4 kg");

    const singular = renderWeeklyRecapEmail({
      ...recap,
      mealsCompleted: 1,
      workoutsCompleted: 1,
    });
    expect(singular.subject).toBe("Your Thrive week: 1 meal, 1 workout");
  });

  it("renders planned meal reminder with escaped title and clean subject", () => {
    const email = renderMealReminderEmail({
      name: "Sam",
      dateKey: "2026-12-27",
      plannedMeal: {
        title: "Dinner <script>\nnext\tline\u2028one\u2029two",
        calories: 520,
        slotLabel: "Dinner",
      },
    });
    expect(email.subject).toBe(
      "Dinner planned: Dinner <script> next line one two",
    );
    expect(email.subject).not.toMatch(/[\r\n\t\u2028\u2029]/);
    expect(email.html).toContain("Dinner &lt;script&gt;");
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("~520 kcal");
    expect(email.html).toContain("2026-12-27");
    expect(email.html).toContain(`${appUrl}/dashboard/meal-plans`);
    expect(email.html).toContain(`${appUrl}/email/mascots/showing-plan.png`);
    expect(email.html).toContain(`${appUrl}/email/mascots/cooking.png`);
    expectEmailBasics(email.html);
  });

  it("renders no-plan meal reminder with escaped name and date", () => {
    const noPlan = renderMealReminderEmail({
      name: "Sam <i>",
      dateKey: "2026-12-27<script>",
      plannedMeal: null,
    });
    expect(noPlan.subject).toBe("Did you log your meal today?");
    expect(noPlan.subject).not.toContain("\n");
    expect(noPlan.html).toContain("Hi Sam &lt;i&gt;,");
    expect(noPlan.html).not.toContain("<i>");
    expect(noPlan.html).toContain("2026-12-27&lt;script&gt;");
    expect(noPlan.html).not.toContain("2026-12-27<script>");
    expect(noPlan.html).toContain(`${appUrl}/dashboard`);
    expect(noPlan.html).toContain(
      `${appUrl}/email/mascots/looking-at-fridge.png`,
    );
    expect(noPlan.html).toContain(`${appUrl}/email/mascots/scanning-phone.png`);
    expectEmailBasics(noPlan.html);
  });

  it("renders weigh-in nudge and escapes dynamic dates", () => {
    const email = renderWeighInNudgeEmail({
      name: "Sam",
      lastWeighInDate: "2026-12-10<script>",
    });
    expect(email.subject).toBe("Weekly weigh-in check");
    expect(email.html).toContain("2026-12-10&lt;script&gt;");
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain(`${appUrl}/dashboard/progress-tracker`);
    expect(email.html).toContain(`${appUrl}/email/mascots/thinking.png`);
    expect(email.html).toContain(`${appUrl}/email/mascots/meditating.png`);
    expectEmailBasics(email.html);

    const noLast = renderWeighInNudgeEmail({ name: "Sam" });
    expect(noLast.html).toContain("No weigh-in logged yet.");
    expectEmailBasics(noLast.html);
  });

  it("returns single-line, control-free subjects for every email type", () => {
    const subjects = [
      renderWelcomeEmail({ name: "Sam" }).subject,
      renderWeeklyRecapEmail({
        name: "Sam",
        weekStart: "2026-12-21",
        weekEnd: "2026-12-27",
        mealsCompleted: 2,
        daysLogged: 2,
        avgCalories: 1900,
        calorieTarget: 2100,
        workoutsCompleted: 1,
        weightChange: null,
        streakDays: 2,
      }).subject,
      renderMealReminderEmail({
        dateKey: "2026-12-27",
        plannedMeal: {
          title: "Dal\tbowl\r\nwith\u2028rice\u2029today",
          calories: 500,
        },
      }).subject,
      renderMealReminderEmail({ dateKey: "2026-12-27", plannedMeal: null })
        .subject,
      renderWeighInNudgeEmail({ name: "Sam" }).subject,
    ];
    for (const subject of subjects) {
      expect(subject.length).toBeGreaterThan(0);
      expect(subject).not.toMatch(/[\r\n\t\u2028\u2029]/);
    }
  });
});
