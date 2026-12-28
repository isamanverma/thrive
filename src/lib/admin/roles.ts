export const USER_ROLE = "user";
export const ADMIN_ROLE = "admin";

export type UserRole = typeof ADMIN_ROLE | typeof USER_ROLE;

/** Anything that is not explicitly "admin" is treated as a regular user. */
export function normalizeUserRole(value: unknown): UserRole {
  return typeof value === "string" && value.trim().toLowerCase() === ADMIN_ROLE
    ? ADMIN_ROLE
    : USER_ROLE;
}

export function isAdminRole(value: unknown): boolean {
  return normalizeUserRole(value) === ADMIN_ROLE;
}

/** Comma-separated Clerk user ids allowed to bootstrap the first admin. */
export function parseBootstrapClerkIds(
  raw: string | undefined = process.env.ADMIN_BOOTSTRAP_CLERK_IDS,
): string[] {
  if (!raw) return [];
  const ids = raw
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  return Array.from(new Set(ids));
}

export function isBootstrapAdmin(
  clerkId: string | null | undefined,
  raw: string | undefined = process.env.ADMIN_BOOTSTRAP_CLERK_IDS,
): boolean {
  if (!clerkId) return false;
  return parseBootstrapClerkIds(raw).includes(clerkId);
}
