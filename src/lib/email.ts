import { Resend } from "resend";

import {
  renderMealReminderEmail,
  renderWeeklyRecapEmail,
  renderWeighInNudgeEmail,
  renderWelcomeEmail,
  type WeeklyRecapEmailData,
} from "./emailTemplates";
import { logAppEvent } from "./appLogs";
import { logger, sanitizeLogText } from "./logger";
import { prisma } from "./prisma";

export const EMAIL_TYPES = [
  "welcome",
  "weekly_recap",
  "meal_reminder",
  "weigh_in_nudge",
] as const;
export type EmailType = (typeof EMAIL_TYPES)[number];

export type EmailSkipReason =
  | "not_configured"
  | "missing_recipient"
  | "duplicate"
  | "error";

export interface SendEmailResult {
  sent: boolean;
  skipped?: EmailSkipReason;
  providerId?: string | null;
}

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  type: EmailType;
  userId: string;
  dedupeKey: string;
}

function getEmailConfig(): { apiKey: string; from: string } | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) return null;
  return { apiKey, from };
}

function isEmailLike(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function sanitizeError(error: unknown): Error {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "Email provider error";
  return new Error(sanitizeLogText(message, 500));
}

function readProviderId(result: unknown): string | null {
  if (typeof result !== "object" || result === null) return null;
  const record = result as { data?: unknown };
  if (typeof record.data !== "object" || record.data === null) return null;
  const id = (record.data as { id?: unknown }).id;
  return typeof id === "string" && id ? id : null;
}

function readProviderError(result: unknown): string | null {
  if (typeof result !== "object" || result === null) return null;
  const error = (result as { error?: unknown }).error;
  if (!error) return null;
  if (typeof error === "string") return error;
  if (typeof error === "object" && error !== null) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string") return message;
  }
  return "Email provider rejected the message";
}

/**
 * Sends an email through Resend with per-user/type/dedupe idempotency.
 * Never throws and never logs recipient addresses or API keys.
 */
export async function sendEmail(
  input: SendEmailInput,
): Promise<SendEmailResult> {
  const config = getEmailConfig();
  if (!config) {
    logger.info("email", `Email provider not configured; skipped ${input.type}`);
    return { sent: false, skipped: "not_configured" };
  }

  const to = input.to.trim();
  if (!to || !isEmailLike(to)) {
    logger.warn("email", `Skipped ${input.type}: missing or invalid recipient`);
    return { sent: false, skipped: "missing_recipient" };
  }

  let logId: string | null = null;
  try {
    const existing = await prisma.emailLog.findUnique({
      where: {
        userId_type_dedupeKey: {
          userId: input.userId,
          type: input.type,
          dedupeKey: input.dedupeKey,
        },
      },
      select: { id: true },
    });
    if (existing) return { sent: false, skipped: "duplicate" };

    const log = await prisma.emailLog.create({
      data: {
        userId: input.userId,
        type: input.type,
        dedupeKey: input.dedupeKey,
      },
      select: { id: true },
    });
    logId = log.id;

    const resend = new Resend(config.apiKey);
    const result = await resend.emails.send({
      from: config.from,
      to,
      subject: input.subject,
      html: input.html,
    });

    const providerError = readProviderError(result);
    if (providerError) throw new Error(providerError);

    const providerId = readProviderId(result);
    await prisma.emailLog
      .updateMany({ where: { id: log.id }, data: { providerId } })
      .catch(() => undefined);

    return { sent: true, providerId };
  } catch (error) {
    if (logId) {
      await prisma.emailLog
        .deleteMany({ where: { id: logId } })
        .catch(() => undefined);
    }
    const code = (error as { code?: string })?.code;
    if (code === "P2002") return { sent: false, skipped: "duplicate" };
    const sanitized = sanitizeError(error);
    logAppEvent({
      level: "warn",
      event: "email.send_failed",
      scope: "email",
      message: `Failed to send ${input.type}`,
      error: sanitized,
      userId: input.userId,
      context: { type: input.type, errorCode: code ?? null },
    });
    return { sent: false, skipped: "error" };
  }
}

export interface SendWelcomeEmailInput {
  userId: string;
  to: string;
  name?: string | null;
}

export function sendWelcomeEmail(
  input: SendWelcomeEmailInput,
): Promise<SendEmailResult> {
  const email = renderWelcomeEmail({ name: input.name });
  return sendEmail({
    to: input.to,
    subject: email.subject,
    html: email.html,
    type: "welcome",
    userId: input.userId,
    dedupeKey: "welcome",
  });
}

export interface SendWeeklyRecapEmailInput {
  userId: string;
  to: string;
  name?: string | null;
  recap: WeeklyRecapEmailData;
  dedupeKey: string;
}

export function sendWeeklyRecapEmail(
  input: SendWeeklyRecapEmailInput,
): Promise<SendEmailResult> {
  const email = renderWeeklyRecapEmail({
    ...input.recap,
    name: input.recap.name ?? input.name ?? null,
  });
  return sendEmail({
    to: input.to,
    subject: email.subject,
    html: email.html,
    type: "weekly_recap",
    userId: input.userId,
    dedupeKey: input.dedupeKey,
  });
}

export interface SendMealReminderEmailInput {
  userId: string;
  to: string;
  name?: string | null;
  dateKey: string;
  plannedMeal?: {
    title: string;
    calories: number;
    slotLabel?: string | null;
  } | null;
}

export function sendMealReminderEmail(
  input: SendMealReminderEmailInput,
): Promise<SendEmailResult> {
  const email = renderMealReminderEmail({
    name: input.name,
    dateKey: input.dateKey,
    plannedMeal: input.plannedMeal ?? null,
  });
  return sendEmail({
    to: input.to,
    subject: email.subject,
    html: email.html,
    type: "meal_reminder",
    userId: input.userId,
    dedupeKey: `meal-reminder:${input.dateKey}`,
  });
}

export interface SendWeighInNudgeEmailInput {
  userId: string;
  to: string;
  name?: string | null;
  lastWeighInDate?: string | null;
  dedupeKey: string;
}

export function sendWeighInNudgeEmail(
  input: SendWeighInNudgeEmailInput,
): Promise<SendEmailResult> {
  const email = renderWeighInNudgeEmail({
    name: input.name,
    lastWeighInDate: input.lastWeighInDate ?? null,
  });
  return sendEmail({
    to: input.to,
    subject: email.subject,
    html: email.html,
    type: "weigh_in_nudge",
    userId: input.userId,
    dedupeKey: input.dedupeKey,
  });
}
