import {
  ADMIN_ROLE,
  USER_ROLE,
  isAdminRole,
  isBootstrapAdmin,
  normalizeUserRole,
  parseBootstrapClerkIds,
} from "../src/lib/admin/roles";

describe("admin roles", () => {
  it("normalizes only explicit admin values to admin", () => {
    expect(normalizeUserRole("admin")).toBe(ADMIN_ROLE);
    expect(normalizeUserRole("  ADMIN  ")).toBe(ADMIN_ROLE);
    expect(normalizeUserRole("user")).toBe(USER_ROLE);
    expect(normalizeUserRole("moderator")).toBe(USER_ROLE);
    expect(normalizeUserRole(null)).toBe(USER_ROLE);
    expect(normalizeUserRole(undefined)).toBe(USER_ROLE);
    expect(normalizeUserRole(123)).toBe(USER_ROLE);
    expect(normalizeUserRole({ role: "admin" })).toBe(USER_ROLE);
  });

  it("checks admin role", () => {
    expect(isAdminRole("admin")).toBe(true);
    expect(isAdminRole("Admin ")).toBe(true);
    expect(isAdminRole("user")).toBe(false);
    expect(isAdminRole(null)).toBe(false);
  });

  it("parses and dedupes bootstrap Clerk IDs", () => {
    expect(parseBootstrapClerkIds(undefined)).toEqual([]);
    expect(parseBootstrapClerkIds("")).toEqual([]);
    expect(parseBootstrapClerkIds(" , , ")).toEqual([]);
    expect(parseBootstrapClerkIds("user_1, user_2,user_1 , user_3")).toEqual([
      "user_1",
      "user_2",
      "user_3",
    ]);
  });

  it("matches bootstrap admin only for listed Clerk IDs", () => {
    const raw = "user_1,user_2";
    expect(isBootstrapAdmin("user_1", raw)).toBe(true);
    expect(isBootstrapAdmin("user_2", raw)).toBe(true);
    expect(isBootstrapAdmin("user_3", raw)).toBe(false);
    expect(isBootstrapAdmin("", raw)).toBe(false);
    expect(isBootstrapAdmin(null, raw)).toBe(false);
    expect(isBootstrapAdmin("user_1", "")).toBe(false);
  });
});
