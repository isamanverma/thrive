import type { Prisma } from "@/generated/prisma";
import { EMAIL_TYPES, type EmailType } from "@/lib/email";
import { prisma } from "@/lib/prisma";

import {
  ADMIN_EMAILS_PAGE_SIZE,
  clampPage,
  escapeLikePattern,
  parsePageParam,
  readEnumParam,
  readStringParam,
  type SearchParamsRecord,
} from "./format";

export const EMAIL_RANGE_KEYS = ["7d", "30d", "90d", "all"] as const;
export type EmailRangeKey = (typeof EMAIL_RANGE_KEYS)[number];

export const EMAIL_RANGE_LABELS: Record<EmailRangeKey, string> = {
  "7d": "Last 7 days",
  "30d": "Last 30 days",
  "90d": "Last 90 days",
  all: "All time",
};

export const EMAIL_TYPE_LABELS: Record<EmailType, string> = {
  welcome: "Welcome",
  weekly_recap: "Weekly recap",
  meal_reminder: "Meal reminder",
  weigh_in_nudge: "Weigh-in nudge",
};

const EMAIL_RANGE_MS: Record<Exclude<EmailRangeKey, "all">, number> = {
  "7d": 7 * 24 * 60 * 60 * 1000,
  "30d": 30 * 24 * 60 * 60 * 1000,
  "90d": 90 * 24 * 60 * 60 * 1000,
};

export interface EmailsFilters {
  type: EmailType | "";
  range: EmailRangeKey;
  q: string;
  page: number;
}

export function parseEmailsFilters(params: SearchParamsRecord): EmailsFilters {
  const rawType = readStringParam(params.type, 40);
  const type = (EMAIL_TYPES as readonly string[]).includes(rawType)
    ? (rawType as EmailType)
    : "";
  return {
    type,
    range: readEnumParam(params.range, EMAIL_RANGE_KEYS, "30d"),
    q: readStringParam(params.q, 120),
    page: parsePageParam(params.page),
  };
}

export function getEmailRangeStart(
  range: EmailRangeKey,
  now: Date = new Date(),
): Date | null {
  if (range === "all") return null;
  return new Date(now.getTime() - EMAIL_RANGE_MS[range]);
}

export function buildEmailsWhere(
  filters: Pick<EmailsFilters, "type" | "range" | "q">,
  now: Date = new Date(),
): Prisma.EmailLogWhereInput {
  const where: Prisma.EmailLogWhereInput = {};
  if (filters.type) where.type = filters.type;
  const since = getEmailRangeStart(filters.range, now);
  if (since) where.sentAt = { gte: since };
  if (filters.q) {
    const q = escapeLikePattern(filters.q);
    where.user = {
      is: {
        OR: [
          { email: { contains: q, mode: "insensitive" } },
          { name: { contains: q, mode: "insensitive" } },
          { id: { equals: filters.q } },
        ],
      },
    };
  }
  return where;
}

export async function listEmails(filters: EmailsFilters, now: Date = new Date()) {
  const where = buildEmailsWhere(filters, now);
  const total = await prisma.emailLog.count({ where });
  const page = clampPage(filters.page, total, ADMIN_EMAILS_PAGE_SIZE);
  const [rows, typeGroups] = await Promise.all([
    prisma.emailLog.findMany({
      where,
      orderBy: [{ sentAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * ADMIN_EMAILS_PAGE_SIZE,
      take: ADMIN_EMAILS_PAGE_SIZE,
      select: {
        id: true,
        type: true,
        dedupeKey: true,
        sentAt: true,
        user: { select: { id: true, email: true, name: true } },
      },
    }),
    prisma.emailLog.groupBy({
      by: ["type"],
      _count: { _all: true },
    }),
  ]);

  const countByType = new Map<string, number>();
  for (const group of typeGroups) {
    countByType.set(group.type, group._count._all);
  }

  return {
    rows,
    total,
    page,
    pageCount: Math.max(1, Math.ceil(total / ADMIN_EMAILS_PAGE_SIZE)),
    pageSize: ADMIN_EMAILS_PAGE_SIZE,
    filters: { ...filters, page },
    typeCounts: EMAIL_TYPES.map((type) => ({
      type,
      label: EMAIL_TYPE_LABELS[type],
      count: countByType.get(type) ?? 0,
    })),
  };
}
