import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";

import { logAppEvent } from "@/lib/appLogs";
import { logger } from "@/lib/logger";
import { prisma } from "@/lib/prisma";
import { ensureUserForClerk } from "@/lib/userAccount";

import {
  ADMIN_ROLE,
  isBootstrapAdmin,
  normalizeUserRole,
  type UserRole,
} from "./roles";

export interface AdminViewer {
  id: string;
  clerkId: string;
  email: string;
  name: string | null;
  role: UserRole;
}

interface ViewerRecord {
  id: string;
  clerkId: string;
  email: string;
  name: string | null;
  role: string;
}

const viewerSelect = {
  id: true,
  clerkId: true,
  email: true,
  name: true,
  role: true,
} as const;

function toAdminViewer(record: ViewerRecord): AdminViewer | null {
  if (normalizeUserRole(record.role) !== ADMIN_ROLE) return null;
  return {
    id: record.id,
    clerkId: record.clerkId,
    email: record.email,
    name: record.name,
    role: ADMIN_ROLE,
  };
}

function isDatabaseConnectivityError(error: unknown): boolean {
  const code = (error as { code?: unknown })?.code;
  return (
    typeof code === "string" &&
    ["P1000", "P1001", "P1002", "P1003", "P1008", "P1017", "P2024"].includes(
      code,
    )
  );
}

/**
 * Resolve the signed-in admin from the DB role. Fails closed on any error.
 *
 * Bootstrap: `ADMIN_BOOTSTRAP_CLERK_IDS` can promote a matching Clerk user
 * only while no admin exists. Once any admin exists, the env list is inert.
 */
export async function resolveAdminViewer(): Promise<AdminViewer | null> {
  let clerkId: string | null = null;
  try {
    const session = await auth();
    clerkId = session.userId ?? null;
  } catch (error) {
    if (isDynamicServerError(error)) throw error;
    logger.warn("admin-auth", "Could not read session", error);
    return null;
  }
  if (!clerkId) return null;

  try {
    let record: ViewerRecord | null = await prisma.user.findUnique({
      where: { clerkId },
      select: viewerSelect,
    });
    const bootstrap = isBootstrapAdmin(clerkId);

    if (
      bootstrap &&
      (!record || normalizeUserRole(record.role) !== ADMIN_ROLE)
    ) {
      const adminCount = await prisma.user.count({
        where: { role: { equals: ADMIN_ROLE, mode: "insensitive" } },
      });
      if (adminCount === 0) {
        if (!record) {
          const created = await ensureUserForClerk(clerkId);
          record = {
            id: created.id,
            clerkId: created.clerkId,
            email: created.email,
            name: created.name,
            role: created.role,
          };
        }
        if (record && normalizeUserRole(record.role) !== ADMIN_ROLE) {
          const promoted = await prisma.user.updateMany({
            where: {
              id: record.id,
              NOT: {
                role: { equals: ADMIN_ROLE, mode: "insensitive" },
              },
            },
            data: { role: ADMIN_ROLE },
          });
          record = { ...record, role: ADMIN_ROLE };
          if (promoted.count > 0) {
            logAppEvent({
              level: "info",
              event: "admin.bootstrapped",
              scope: "admin-auth",
              message: "Promoted first admin from bootstrap allowlist",
              userId: record.id,
            });
          }
        }
      }
    }

    if (!record) return null;
    return toAdminViewer(record);
  } catch (error) {
    if (isDatabaseConnectivityError(error)) {
      // DB outage shouldn't take down dashboard chrome; fail closed quietly.
      logger.warn(
        "admin-auth",
        "Admin check skipped because the database is unreachable",
        error,
      );
      return null;
    }
    logger.error("admin-auth", "Failed to resolve admin access", error);
    return null;
  }
}

/** Next's prerender bailout must bubble up instead of looking like an auth failure. */
function isDynamicServerError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    (error as { digest?: unknown }).digest === "DYNAMIC_SERVER_USAGE"
  );
}

/** Boolean helper for rendering admin links; never throws (except Next dynamic bailout). */
export async function isAdminViewer(): Promise<boolean> {
  try {
    return (await resolveAdminViewer()) !== null;
  } catch (error) {
    if (isDynamicServerError(error)) throw error;
    return false;
  }
}

/** Server-component guard. Non-admins receive the hidden 404. */
export async function requireAdminPage(): Promise<AdminViewer> {
  const viewer = await resolveAdminViewer();
  if (!viewer) notFound();
  return viewer;
}
