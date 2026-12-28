const mockPrisma: Record<string, any> = {
  user: {
    findUnique: jest.fn(),
    count: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
};

const mockAuth = jest.fn();
const mockEnsureUserForClerk = jest.fn();
const mockNotFound = jest.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));
jest.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));
jest.mock("../src/lib/userAccount", () => ({
  ensureUserForClerk: (...args: unknown[]) => mockEnsureUserForClerk(...args),
}));
jest.mock("next/navigation", () => ({ notFound: () => mockNotFound() }));

import {
  isAdminViewer,
  requireAdminPage,
  resolveAdminViewer,
} from "../src/lib/admin/auth";

const originalEnv = { ...process.env };

function adminRecord(overrides: Record<string, unknown> = {}) {
  return {
    id: "user-1",
    clerkId: "clerk-admin",
    email: "admin@example.com",
    name: "Admin User",
    role: "admin",
    ...overrides,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  process.env = { ...originalEnv };
  delete process.env.ADMIN_BOOTSTRAP_CLERK_IDS;
  mockAuth.mockResolvedValue({ userId: "clerk-admin" });
  mockPrisma.user.findUnique.mockReset();
  mockPrisma.user.count.mockReset();
  mockPrisma.user.update.mockReset();
  mockPrisma.user.updateMany.mockReset();
  mockPrisma.user.count.mockResolvedValue(0);
  mockPrisma.user.update.mockImplementation(async (opts: any) => ({
    id: opts.where.id,
    ...opts.data,
  }));
  mockPrisma.user.updateMany.mockResolvedValue({ count: 1 });
  mockEnsureUserForClerk.mockReset();
  mockNotFound.mockClear();
});

afterAll(() => {
  process.env = originalEnv;
});

describe("resolveAdminViewer", () => {
  it("returns null without a Clerk session", async () => {
    mockAuth.mockResolvedValue({ userId: null });
    expect(await resolveAdminViewer()).toBeNull();
    expect(mockPrisma.user.findUnique).not.toHaveBeenCalled();
  });

  it("returns null when Clerk auth throws", async () => {
    mockAuth.mockRejectedValue(new Error("clerk down"));
    expect(await resolveAdminViewer()).toBeNull();
  });

  it("rethrows Next dynamic prerender bailouts without logging them as auth failures", async () => {
    const bailout = Object.assign(new Error("Dynamic server usage"), {
      digest: "DYNAMIC_SERVER_USAGE",
    });
    mockAuth.mockRejectedValue(bailout);
    await expect(resolveAdminViewer()).rejects.toThrow("Dynamic server usage");
    await expect(isAdminViewer()).rejects.toThrow("Dynamic server usage");
  });

  it("returns the viewer for a DB admin", async () => {
    mockPrisma.user.findUnique.mockResolvedValue(adminRecord());
    await expect(resolveAdminViewer()).resolves.toEqual({
      id: "user-1",
      clerkId: "clerk-admin",
      email: "admin@example.com",
      name: "Admin User",
      role: "admin",
    });
    expect(mockPrisma.user.count).not.toHaveBeenCalled();
    expect(mockPrisma.user.update).not.toHaveBeenCalled();
  });

  it("returns null for a signed-in regular user", async () => {
    process.env.ADMIN_BOOTSTRAP_CLERK_IDS = "clerk-someone-else";
    mockPrisma.user.findUnique.mockResolvedValue(
      adminRecord({ role: "user" }),
    );
    expect(await resolveAdminViewer()).toBeNull();
    expect(mockPrisma.user.count).not.toHaveBeenCalled();
    expect(mockPrisma.user.update).not.toHaveBeenCalled();
  });

  it("returns null for a missing user without bootstrap", async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    expect(await resolveAdminViewer()).toBeNull();
    expect(mockPrisma.user.count).not.toHaveBeenCalled();
    expect(mockEnsureUserForClerk).not.toHaveBeenCalled();
  });

  it("promotes an allowlisted existing user only while no admin exists", async () => {
    process.env.ADMIN_BOOTSTRAP_CLERK_IDS = "clerk-admin";
    mockPrisma.user.findUnique.mockResolvedValue(
      adminRecord({ role: "user" }),
    );
    mockPrisma.user.count.mockResolvedValue(0);

    const viewer = await resolveAdminViewer();
    expect(viewer?.role).toBe("admin");
    expect(mockPrisma.user.count).toHaveBeenCalledWith({
      where: { role: { equals: "admin", mode: "insensitive" } },
    });
    expect(mockPrisma.user.updateMany).toHaveBeenCalledWith({
      where: {
        id: "user-1",
        NOT: { role: { equals: "admin", mode: "insensitive" } },
      },
      data: { role: "admin" },
    });
    expect(mockEnsureUserForClerk).not.toHaveBeenCalled();
  });

  it("provisions and promotes an allowlisted new user when no admin exists", async () => {
    process.env.ADMIN_BOOTSTRAP_CLERK_IDS = "clerk-admin";
    mockPrisma.user.findUnique.mockResolvedValue(null);
    mockPrisma.user.count.mockResolvedValue(0);
    mockEnsureUserForClerk.mockResolvedValue({
      id: "user-new",
      clerkId: "clerk-admin",
      email: "new@example.com",
      name: null,
      role: "user",
    });

    const viewer = await resolveAdminViewer();
    expect(viewer).toEqual({
      id: "user-new",
      clerkId: "clerk-admin",
      email: "new@example.com",
      name: null,
      role: "admin",
    });
    expect(mockEnsureUserForClerk).toHaveBeenCalledWith("clerk-admin");
    expect(mockPrisma.user.updateMany).toHaveBeenCalledWith({
      where: {
        id: "user-new",
        NOT: { role: { equals: "admin", mode: "insensitive" } },
      },
      data: { role: "admin" },
    });
  });

  it("does not apply the bootstrap allowlist once an admin exists", async () => {
    process.env.ADMIN_BOOTSTRAP_CLERK_IDS = "clerk-admin";
    mockPrisma.user.findUnique.mockResolvedValue(
      adminRecord({ role: "user" }),
    );
    mockPrisma.user.count.mockResolvedValue(1);

    expect(await resolveAdminViewer()).toBeNull();
    expect(mockPrisma.user.update).not.toHaveBeenCalled();
    expect(mockEnsureUserForClerk).not.toHaveBeenCalled();
  });

  it("does not re-promote a demoted allowlisted admin if another admin exists", async () => {
    process.env.ADMIN_BOOTSTRAP_CLERK_IDS = "clerk-admin,clerk-other";
    mockPrisma.user.findUnique.mockResolvedValue(
      adminRecord({ role: "user" }),
    );
    mockPrisma.user.count.mockResolvedValue(2);
    expect(await resolveAdminViewer()).toBeNull();
    expect(mockPrisma.user.update).not.toHaveBeenCalled();
  });

  it("fails closed when the database lookup throws", async () => {
    mockPrisma.user.findUnique.mockRejectedValue(new Error("db down"));
    expect(await resolveAdminViewer()).toBeNull();
  });

  it("fails closed when the bootstrap update fails", async () => {
    process.env.ADMIN_BOOTSTRAP_CLERK_IDS = "clerk-admin";
    mockPrisma.user.findUnique.mockResolvedValue(
      adminRecord({ role: "user" }),
    );
    mockPrisma.user.count.mockResolvedValue(0);
    mockPrisma.user.updateMany.mockRejectedValue(new Error("write failed"));
    expect(await resolveAdminViewer()).toBeNull();
  });

  it("handles a concurrent bootstrap no-op without logging a duplicate promotion", async () => {
    process.env.ADMIN_BOOTSTRAP_CLERK_IDS = "clerk-admin";
    mockPrisma.user.findUnique.mockResolvedValue(
      adminRecord({ role: "user" }),
    );
    mockPrisma.user.count.mockResolvedValue(0);
    mockPrisma.user.updateMany.mockResolvedValue({ count: 0 });
    const viewer = await resolveAdminViewer();
    expect(viewer?.role).toBe("admin");
    expect(mockPrisma.user.updateMany).toHaveBeenCalledTimes(1);
  });
});

describe("admin page helpers", () => {
  it("returns a boolean for the dashboard sidebar shortcut", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce(adminRecord());
    await expect(isAdminViewer()).resolves.toBe(true);

    mockPrisma.user.findUnique.mockResolvedValueOnce(
      adminRecord({ role: "user" }),
    );
    await expect(isAdminViewer()).resolves.toBe(false);
  });

  it("requireAdminPage hides non-admins behind notFound", async () => {
    mockPrisma.user.findUnique.mockResolvedValue(
      adminRecord({ role: "user" }),
    );
    await expect(requireAdminPage()).rejects.toThrow("NEXT_NOT_FOUND");
    expect(mockNotFound).toHaveBeenCalledTimes(1);
  });

  it("requireAdminPage returns the admin viewer", async () => {
    mockPrisma.user.findUnique.mockResolvedValue(adminRecord());
    const viewer = await requireAdminPage();
    expect(viewer.id).toBe("user-1");
    expect(mockNotFound).not.toHaveBeenCalled();
  });
});
