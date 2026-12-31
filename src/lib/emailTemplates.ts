import {
  escapeHtml,
  greeting,
  renderAccentBand,
  renderCta,
  renderDocument,
  renderFooter,
  renderHeader,
  renderHero,
  renderMascot,
  renderParagraph,
  renderRule,
  renderWelcomeFeatures,
  singleLine,
} from "./emailLayout";
import type { RenderedEmail } from "./emailLayout";

export { escapeHtml, getAppUrl, singleLine } from "./emailLayout";
export type { RenderedEmail } from "./emailLayout";

export function renderWelcomeEmail(input?: {
  name?: string | null;
}): RenderedEmail {
  const rowsHtml = [
    renderHeader("Welcome"),
    renderHero({
      greetingHtml: greeting(input?.name),
      title: "Welcome to Thrive.",
      mascot: "sayingHello",
      mascotWidth: 166,
    }),
    renderParagraph(
      "Start with your next meal. Describe it the way you'd tell a friend, and Thrive handles the calories, macros and ingredients.",
    ),
    renderRule(),
    renderWelcomeFeatures(),
    renderCta({
      label: "Log your first meal",
      path: "/dashboard",
      secondaryLabel: "Set your targets",
      secondaryPath: "/dashboard/settings",
    }),
    renderFooter("You're receiving this because you created a Thrive account."),
  ].join("");
  return {
    subject: singleLine("Welcome to Thrive"),
    html: renderDocument({
      preheader: "One sentence is enough to log a meal.",
      title: "Welcome to Thrive",
      rowsHtml,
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

function statCell(
  value: string,
  label: string,
  left: boolean,
  bottom: boolean,
): string {
  const padding = left ? "18px 0 18px 20px" : "18px 20px 18px 0";
  const borderLeft = left ? "border-left:1px solid #e8ddcc;" : "";
  const borderBottom = bottom ? "border-bottom:1px solid #e8ddcc;" : "";
  return `<td width="50%" valign="top" style="width:50%;vertical-align:top;padding:${padding};${borderLeft}${borderBottom}">
    <div style="font-size:11px;font-weight:700;letter-spacing:0.13em;text-transform:uppercase;line-height:1.4;color:#6b6358;">${escapeHtml(label)}</div>
    <div class="big" style="margin-top:6px;font-size:42px;line-height:1;font-weight:800;letter-spacing:-0.04em;color:#1c1917;">${escapeHtml(value)}</div>
  </td>`;
}

export function renderWeeklyRecapEmail(
  input: WeeklyRecapEmailData,
): RenderedEmail {
  const subject = singleLine(
    `Your Thrive week: ${input.mealsCompleted} ${
      input.mealsCompleted === 1 ? "meal" : "meals"
    }, ${input.workoutsCompleted} ${
      input.workoutsCompleted === 1 ? "workout" : "workouts"
    }`,
  );
  const change = input.weightChange;
  const hasWeight = change !== null;
  const weightText =
    change === null
      ? "No weigh-ins yet"
      : `${change > 0 ? "+" : ""}${change.toFixed(1)} kg`;
  const closingLine =
    input.daysLogged >= 5
      ? "Five or more days logged — the habit is holding."
      : "Log one more day next week and your averages sharpen up.";

  const avgRow = `<tr>
    <td class="px" style="padding:22px 40px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td valign="bottom" style="vertical-align:bottom;">
            <div style="font-size:11px;font-weight:700;letter-spacing:0.13em;text-transform:uppercase;line-height:1.4;color:#6b6358;">Average calories</div>
            <div class="big" style="margin-top:6px;font-size:42px;line-height:1;font-weight:800;letter-spacing:-0.04em;color:#1c1917;">${escapeHtml(String(input.avgCalories))}<span style="font-size:16px;font-weight:600;letter-spacing:0;color:#5f574c;"> kcal</span></div>
          </td>
          <td align="right" valign="bottom" style="vertical-align:bottom;text-align:right;font-size:12px;line-height:1.5;color:#6b6358;">
            Target<br /><strong style="font-size:14px;color:#1c1917;">${escapeHtml(String(input.calorieTarget))} kcal</strong>
          </td>
        </tr>
      </table>
    </td>
  </tr>`;
  const weightRow = `<tr>
    <td class="px" style="padding:24px 40px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td valign="middle" style="vertical-align:middle;padding-right:12px;">
            <div style="font-size:11px;font-weight:700;letter-spacing:0.13em;text-transform:uppercase;line-height:1.4;color:#6b6358;">Weight change</div>
            <div class="big" style="margin-top:6px;font-size:${hasWeight ? "40" : "24"}px;line-height:${hasWeight ? "1" : "1.2"};font-weight:800;letter-spacing:-0.04em;color:${hasWeight ? "#c2410c" : "#5f574c"};">${escapeHtml(weightText)}</div>
            ${hasWeight ? "" : `<div style="margin-top:6px;font-size:13px;line-height:1.5;color:#6b6358;">One weigh-in starts the trend.</div>`}
          </td>
          <td width="108" align="right" valign="bottom" style="width:108px;vertical-align:bottom;text-align:right;font-size:0;line-height:0;">${renderMascot("thumbsUp", 94)}</td>
        </tr>
      </table>
    </td>
  </tr>`;

  const rowsHtml = [
    renderHeader("Weekly recap", `${input.weekStart} – ${input.weekEnd}`),
    renderHero({
      greetingHtml: greeting(input.name),
      eyebrow: "Seven days",
      title: "The week, counted.",
      mascot: "runningHappy",
      mascotWidth: 168,
    }),
    `<tr><td class="px" style="padding:26px 40px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #e8ddcc;border-bottom:1px solid #e8ddcc;">
        <tr>${statCell(String(input.mealsCompleted), "Meals logged", false, true)}${statCell(String(input.daysLogged), "Days logged", true, true)}</tr>
        <tr>${statCell(String(input.workoutsCompleted), "Workouts", false, false)}${statCell(String(input.streakDays), "Day streak", true, false)}</tr>
      </table>
    </td></tr>`,
    avgRow,
    weightRow,
    renderRule(),
    renderAccentBand("relaxingCoffee", "That's the week.", closingLine),
    renderCta({
      label: "See your progress",
      path: "/dashboard/progress-tracker",
      secondaryLabel: "Open dashboard",
      secondaryPath: "/dashboard",
    }),
    renderFooter(
      "You're receiving this because weekly recaps are enabled in Thrive.",
    ),
  ].join("");

  return {
    subject,
    html: renderDocument({
      preheader: `${input.mealsCompleted} meals and ${input.workoutsCompleted} workouts last week.`,
      title: "Your weekly recap",
      rowsHtml,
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

  if (planned) {
    const rowsHtml = [
      renderHeader("Meal reminder", input.dateKey),
      renderHero({
        greetingHtml: greeting(input.name),
        eyebrow: planned.slotLabel
          ? `${planned.slotLabel} · planned`
          : "Planned meal",
        title: planned.title,
        leadHtml: `<span style="font-size:20px;font-weight:700;letter-spacing:-0.01em;color:#c2410c;">~${escapeHtml(String(planned.calories))} kcal</span>`,
        mascot: "showingPlan",
        mascotWidth: 170,
      }),
      renderParagraph(
        "It's on the board. Ate it? Mark it eaten. Swapped it? Log what you actually had.",
      ),
      renderRule(),
      renderAccentBand(
        "cooking",
        "Plans don't count until they're eaten.",
        "Mark it eaten on the board so today's totals include it.",
      ),
      renderCta({
        label: "Open meal board",
        path: "/dashboard/meal-plans",
        secondaryLabel: "Log what I ate",
        secondaryPath: "/dashboard",
      }),
      renderFooter(
        "You're receiving this because meal reminders are enabled in Thrive.",
      ),
    ];
    return {
      subject,
      html: renderDocument({
        preheader: `${planned.slotLabel ?? "Meal"} planned: ${planned.title} (~${planned.calories} kcal)`,
        title: "Meal reminder",
        rowsHtml: rowsHtml.join(""),
      }),
    };
  }

  const rowsHtml = [
    renderHeader("Meal reminder", input.dateKey),
    renderHero({
      greetingHtml: greeting(input.name),
      eyebrow: "Today's timeline",
      title: "What did you eat today?",
      mascot: "lookingAtFridge",
      mascotWidth: 170,
    }),
    renderParagraph(
      "Nothing on today's timeline yet. One sentence is enough — “two eggs on toast and a flat white” — and Thrive fills in the rest.",
    ),
    renderRule(),
    renderAccentBand(
      "scanningPhone",
      "On your phone?",
      "Say it out loud — voice input works too.",
    ),
    renderCta({
      label: "Log a meal",
      path: "/dashboard",
      secondaryLabel: "Open meal board",
      secondaryPath: "/dashboard/meal-plans",
    }),
    renderFooter(
      "You're receiving this because meal reminders are enabled in Thrive.",
    ),
  ];
  return {
    subject,
    html: renderDocument({
      preheader: "No meals logged yet today.",
      title: "Meal reminder",
      rowsHtml: rowsHtml.join(""),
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
  const lastDate = input?.lastWeighInDate?.trim();
  const bodyHtml = lastDate
    ? `No weigh-in in the last 7 days. Last logged: <strong>${escapeHtml(lastDate)}</strong>.`
    : "No weigh-in logged yet.";

  const rowsHtml = [
    renderHeader("Weigh-in"),
    renderHero({
      greetingHtml: greeting(input?.name),
      eyebrow: "Weekly check-in",
      title: "One number, once a week.",
      mascot: "thinking",
      mascotWidth: 160,
    }),
    renderParagraph(bodyHtml),
    renderRule(),
    renderAccentBand(
      "meditating",
      "Ten seconds, tops.",
      "Step on, log it, and your weight trend and daily targets stay accurate.",
    ),
    renderCta({
      label: "Log weight",
      path: "/dashboard/progress-tracker",
      secondaryLabel: "Open dashboard",
      secondaryPath: "/dashboard",
    }),
    renderFooter(
      "You're receiving this because reminder emails are enabled in Thrive.",
    ),
  ];
  return {
    subject: singleLine("Weekly weigh-in check"),
    html: renderDocument({
      preheader: "A weekly weigh-in keeps your trend accurate.",
      title: "Weigh-in reminder",
      rowsHtml: rowsHtml.join(""),
    }),
  };
}
