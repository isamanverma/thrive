const DEFAULT_APP_URL = "http://localhost:3000";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

export function getAppUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim() || DEFAULT_APP_URL;
  let normalized = raw.replace(/\/+$/, "");
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      normalized = DEFAULT_APP_URL;
    }
  } catch {
    normalized = DEFAULT_APP_URL;
  }
  return normalized;
}

function appLink(path: string): string {
  return `${getAppUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

function greeting(name?: string | null): string {
  const trimmed = name?.trim();
  return trimmed ? `Hi ${escapeHtml(trimmed)},` : "Hi there,";
}

interface LayoutInput {
  preheader: string;
  title: string;
  bodyHtml: string;
  ctaLabel: string;
  ctaPath: string;
  secondaryLabel?: string;
  secondaryPath?: string;
  footerNote: string;
}

function renderLayout(input: LayoutInput): string {
  const appUrl = getAppUrl();
  const logoUrl = `${escapeHtml(appUrl)}/email/logo.png`;
  const mascotUrl = `${escapeHtml(appUrl)}/email/mascot.png`;
  const ctaUrl = escapeHtml(appLink(input.ctaPath));
  const secondaryUrl = input.secondaryPath
    ? escapeHtml(appLink(input.secondaryPath))
    : null;
  const settingsUrl = escapeHtml(appLink("/dashboard/settings"));

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <title>${escapeHtml(input.title)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(input.preheader)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f5;">
      <tr>
        <td align="center" style="padding:24px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#ffffff;border:1px solid #e4e4e7;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:20px 28px;border-bottom:1px solid #f4f4f5;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="left" style="vertical-align:middle;">
                      <img src="${logoUrl}" width="32" height="32" alt="" style="display:inline-block;width:32px;height:32px;border-radius:8px;vertical-align:middle;margin-right:8px;" />
                      <span style="font-size:18px;font-weight:700;letter-spacing:-0.02em;color:#18181b;vertical-align:middle;">Thrive</span>
                    </td>
                    <td align="right" style="vertical-align:middle;">
                      <img src="${mascotUrl}" width="44" height="48" alt="" style="display:block;width:44px;height:48px;" />
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 12px;font-size:22px;line-height:1.25;letter-spacing:-0.02em;color:#18181b;">${escapeHtml(input.title)}</h1>
                <div style="font-size:15px;line-height:1.65;color:#3f3f46;">${input.bodyHtml}</div>
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;">
                  <tr>
                    <td style="border-radius:999px;background-color:#ea580c;">
                      <a href="${ctaUrl}" style="display:inline-block;padding:12px 22px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px;">${escapeHtml(input.ctaLabel)}</a>
                    </td>
                    ${
                      secondaryUrl && input.secondaryLabel
                        ? `<td style="padding-left:14px;"><a href="${secondaryUrl}" style="font-size:13px;font-weight:600;color:#52525b;text-decoration:underline;">${escapeHtml(input.secondaryLabel)}</a></td>`
                        : ""
                    }
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 28px;background-color:#fafafa;border-top:1px solid #f4f4f5;font-size:12px;line-height:1.6;color:#71717a;">
                <p style="margin:0;">${escapeHtml(input.footerNote)}</p>
                <p style="margin:6px 0 0;">
                  <a href="${settingsUrl}" style="color:#71717a;text-decoration:underline;">Manage email preferences</a>
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export interface RenderedEmail {
  subject: string;
  html: string;
}

export function renderWelcomeEmail(input?: {
  name?: string | null;
}): RenderedEmail {
  const subject = "Welcome to Thrive";
  const bodyHtml = `
    <p style="margin:0 0 12px;">${greeting(input?.name)}</p>
    <p style="margin:0 0 12px;">Welcome to Thrive. Describe what you ate in one sentence — or plan ahead on your week board — and Thrive turns it into ingredients, calories and macros.</p>
    <p style="margin:0;">Start with your next meal. Your daily target, meal plan and training week follow from there.</p>`;
  return {
    subject,
    html: renderLayout({
      preheader: "One sentence is enough to log a meal.",
      title: "Welcome to Thrive",
      bodyHtml,
      ctaLabel: "Log your first meal",
      ctaPath: "/dashboard",
      secondaryLabel: "Open settings",
      secondaryPath: "/dashboard/settings",
      footerNote: "You received this because you created a Thrive account.",
    }),
  };
}

export interface WeeklyRecapEmailData {
  name?: string | null;
  weekStart: string;
  weekEnd: string;
  mealsCompleted: number;
  daysLogged: number;
  avgCalories: number;
  calorieTarget: number;
  workoutsCompleted: number;
  weightChange: number | null;
  streakDays: number;
}

function statRow(label: string, value: string): string {
  return `<tr>
    <td style="padding:7px 0;border-bottom:1px solid #f4f4f5;font-size:13px;color:#71717a;">${escapeHtml(label)}</td>
    <td align="right" style="padding:7px 0;border-bottom:1px solid #f4f4f5;font-size:13px;font-weight:600;color:#18181b;">${escapeHtml(value)}</td>
  </tr>`;
}

export function renderWeeklyRecapEmail(
  input: WeeklyRecapEmailData,
): RenderedEmail {
  const subject = `Your Thrive week: ${input.mealsCompleted} ${
    input.mealsCompleted === 1 ? "meal" : "meals"
  }, ${input.workoutsCompleted} ${
    input.workoutsCompleted === 1 ? "workout" : "workouts"
  }`;
  const weightText =
    input.weightChange === null
      ? "No weigh-ins yet"
      : `${input.weightChange > 0 ? "+" : ""}${input.weightChange.toFixed(1)} kg`;
  const bodyHtml = `
    <p style="margin:0 0 12px;">${greeting(input.name)}</p>
    <p style="margin:0 0 16px;">Here is your week from <strong>${escapeHtml(input.weekStart)}</strong> to <strong>${escapeHtml(input.weekEnd)}</strong>.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #e4e4e7;border-radius:12px;padding:8px 16px;">
      ${statRow("Meals logged", String(input.mealsCompleted))}
      ${statRow("Days logged", String(input.daysLogged))}
      ${statRow("Avg calories", `${input.avgCalories} kcal / target ${input.calorieTarget} kcal`)}
      ${statRow("Workouts done", String(input.workoutsCompleted))}
      ${statRow("Weight change", weightText)}
      ${statRow("Meal-logging streak", `${input.streakDays} ${input.streakDays === 1 ? "day" : "days"}`)}
    </table>
    <p style="margin:16px 0 0;">One small thing for next week: ${escapeHtml(
      input.daysLogged >= 5
        ? "consistency is working — keep the streak alive."
        : "log one extra day and your averages get sharper.",
    )}</p>`;
  return {
    subject,
    html: renderLayout({
      preheader: `${input.mealsCompleted} meals and ${input.workoutsCompleted} workouts last week.`,
      title: "Your weekly recap",
      bodyHtml,
      ctaLabel: "See your progress",
      ctaPath: "/dashboard/progress-tracker",
      secondaryLabel: "Open dashboard",
      secondaryPath: "/dashboard",
      footerNote:
        "You are receiving this because weekly recap emails are enabled in Thrive.",
    }),
  };
}

export interface MealReminderEmailData {
  name?: string | null;
  dateKey: string;
  plannedMeal?: {
    title: string;
    calories: number;
    slotLabel?: string | null;
  } | null;
}

export function renderMealReminderEmail(
  input: MealReminderEmailData,
): RenderedEmail {
  const planned = input.plannedMeal;
  const subject = singleLine(
    planned
      ? `${planned.slotLabel ? `${planned.slotLabel} planned` : "Planned meal"}: ${planned.title}`
      : "Did you log your meal today?",
  );
  const bodyHtml = planned
    ? `
    <p style="margin:0 0 12px;">${greeting(input.name)}</p>
    <p style="margin:0 0 12px;">You planned <strong>${escapeHtml(planned.title)}</strong>${planned.slotLabel ? ` for ${escapeHtml(planned.slotLabel.toLowerCase())}` : ""} (~${planned.calories} kcal).</p>
    <p style="margin:0;">Ate it? Open the board to mark it eaten — or add what you actually had.</p>`
    : `
    <p style="margin:0 0 12px;">${greeting(input.name)}</p>
    <p style="margin:0 0 12px;">Nothing logged for ${escapeHtml(input.dateKey)} yet.</p>
    <p style="margin:0;">One sentence is enough — “two eggs on toast and a flat white” — and Thrive handles the rest.</p>`;
  return {
    subject,
    html: renderLayout({
      preheader: planned
        ? `${planned.slotLabel ?? "Meal"} planned: ${planned.title} (~${planned.calories} kcal)`
        : "No meals logged yet today.",
      title: planned ? "Still on the menu?" : "What did you eat today?",
      bodyHtml,
      ctaLabel: planned ? "Open meal board" : "Log a meal",
      ctaPath: planned ? "/dashboard/meal-plans" : "/dashboard",
      footerNote:
        "You are receiving this because reminder emails are enabled in Thrive.",
    }),
  };
}

export interface WeighInNudgeEmailData {
  name?: string | null;
  lastWeighInDate?: string | null;
}

export function renderWeighInNudgeEmail(
  input?: WeighInNudgeEmailData,
): RenderedEmail {
  const subject = "Weekly weigh-in check";
  const lastLine = input?.lastWeighInDate
    ? `Your last logged weigh-in was ${escapeHtml(input.lastWeighInDate)}.`
    : "You haven't logged a weigh-in yet.";
  const bodyHtml = `
    <p style="margin:0 0 12px;">${greeting(input?.name)}</p>
    <p style="margin:0 0 12px;">No weigh-in in the last 7 days. ${lastLine}</p>
    <p style="margin:0;">One quick check-in keeps your weight trend and daily targets accurate.</p>`;
  return {
    subject,
    html: renderLayout({
      preheader: "A weekly weigh-in keeps your trend accurate.",
      title: "Time for a quick weigh-in",
      bodyHtml,
      ctaLabel: "Log weight",
      ctaPath: "/dashboard/progress-tracker",
      secondaryLabel: "Open dashboard",
      secondaryPath: "/dashboard",
      footerNote:
        "You are receiving this because reminder emails are enabled in Thrive.",
    }),
  };
}
