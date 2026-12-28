import { clerkClient } from "@clerk/nextjs/server";

import { logAppEvent } from "./appLogs";
import { logger } from "./logger";
import { prisma } from "./prisma";

/** Resolve the canonical primary email for a Clerk user, when available. */
export async function resolveClerkPrimaryEmail(
  clerkId: string,
): Promise<string | null> {
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(clerkId);
    const primary =
      user.emailAddresses.find(
        (email) => email.id === user.primaryEmailAddressId,
      ) ?? user.emailAddresses[0];
    return primary?.emailAddress?.trim() || null;
  } catch (error) {
    logger.warn("user-account", "Could not resolve Clerk primary email", error);
    return null;
  }
}

function isPlaceholderEmail(email: string): boolean {
  return email.endsWith("@placeholder.local");
}

/**
 * Ensure a user row exists for the authenticated Clerk id.
 *
 * Uses an upsert to avoid find-then-create races and prefers the canonical
 * Clerk primary email so placeholder emails are replaced when resolved.
 */
export async function ensureUserForClerk(
  clerkId: string,
  fallbackEmail?: string | null,
) {
  const existing = await prisma.user.findUnique({ where: { clerkId } });
  const needsCanonicalEmail =
    !existing || isPlaceholderEmail(existing.email);
  const canonicalEmail = needsCanonicalEmail
    ? ((await resolveClerkPrimaryEmail(clerkId)) ??
      fallbackEmail?.trim() ??
      null)
    : null;

  if (existing) {
    if (
      isPlaceholderEmail(existing.email) &&
      canonicalEmail &&
      canonicalEmail !== existing.email
    ) {
      return prisma.user.update({
        where: { id: existing.id },
        data: { email: canonicalEmail },
      });
    }
    return existing;
  }

  const email = canonicalEmail || `${clerkId}@placeholder.local`;
  const created = await prisma.user.upsert({
    where: { clerkId },
    update: {},
    create: { clerkId, email },
  });
  logAppEvent({
    level: "info",
    event: "user.provisioned",
    scope: "user-account",
    message: "Provisioned user record for authenticated Clerk user",
    userId: created.id,
    context: {
      isPlaceholderEmail: isPlaceholderEmail(created.email),
    },
  });
  return created;
}
