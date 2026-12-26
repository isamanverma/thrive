const mockPrisma: Record<string, any> = {
  user: {
    findUnique: jest.fn(),
    upsert: jest.fn(),
  },
};

const mockCheckDatabaseConnection = jest.fn();
const mockCreateOrUpdateUserServer = jest.fn();
const mockGetUserByClerkIdServer = jest.fn();

jest.mock("../src/lib/prisma", () => ({
  prisma: mockPrisma,
  checkDatabaseConnection: (...args: unknown[]) =>
    mockCheckDatabaseConnection(...args),
  createOrUpdateUserServer: (...args: unknown[]) =>
    mockCreateOrUpdateUserServer(...args),
  getUserByClerkIdServer: (...args: unknown[]) =>
    mockGetUserByClerkIdServer(...args),
}));

const mockInvalidateUserCache = jest.fn(
  async (..._args: unknown[]): Promise<void> => {},
);

jest.mock("../src/lib/redis", () => ({
  invalidateUserCache: (...args: unknown[]) =>
    mockInvalidateUserCache(...args),
}));

const mockAuth = jest.fn();
const mockClerkClient = jest.fn();

jest.mock("@clerk/nextjs/server", () => ({
  auth: () => mockAuth(),
  clerkClient: () => mockClerkClient(),
}));

const { GET: getUsers, POST: postUsers } = require(
  "../src/app/api/users/route",
);

const AUTH_USER_ID = "user-123";

const mockClerkGetUser = jest.fn();

const clerkUserWithCanonicalEmail = {
  primaryEmailAddressId: "email-1",
  emailAddresses: [
    { id: "email-0", emailAddress: "secondary@example.com" },
    { id: "email-1", emailAddress: "canonical@example.com" },
  ],
};

const storedUser = {
  id: "db-user-1",
  clerkId: AUTH_USER_ID,
  email: "canonical@example.com",
  name: "Test User",
  age: 30,
  weight: 80,
  height: 180,
  sex: "Male",
  activityLevel: "Moderately Active",
  goals: "Lose Weight",
  diet_preference: "Vegetarian",
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
};

const serializedKeys = [
  "activityLevel",
  "age",
  "clerkId",
  "diet_preference",
  "email",
  "goals",
  "height",
  "name",
  "sex",
  "weight",
];

function makeRequest(
  url: string,
  init?: { method?: string; body?: unknown; rawBody?: string },
) {
  return new Request(url, {
    method: init?.method ?? "POST",
    headers: { "Content-Type": "application/json" },
    body:
      init?.rawBody !== undefined
        ? init.rawBody
        : init?.body !== undefined
          ? JSON.stringify(init.body)
          : undefined,
  }) as any;
}

function postBody(body: unknown) {
  return postUsers(
    makeRequest("http://localhost/api/users", { method: "POST", body }),
  );
}

function getRequest(url = "http://localhost/api/users") {
  return getUsers(new Request(url) as any);
}

describe("/api/users hardening", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockAuth.mockReset();
    mockAuth.mockResolvedValue({ userId: AUTH_USER_ID });

    mockCheckDatabaseConnection.mockReset();
    mockCheckDatabaseConnection.mockResolvedValue(true);

    mockCreateOrUpdateUserServer.mockReset();
    mockGetUserByClerkIdServer.mockReset();
    mockInvalidateUserCache.mockReset();
    mockInvalidateUserCache.mockResolvedValue(undefined);

    mockClerkGetUser.mockReset();
    mockClerkGetUser.mockResolvedValue(clerkUserWithCanonicalEmail);
    mockClerkClient.mockReset();
    mockClerkClient.mockResolvedValue({
      users: { getUser: mockClerkGetUser },
    });
  });

  describe("authentication", () => {
    it("GET returns 401 when unauthenticated", async () => {
      mockAuth.mockResolvedValueOnce({ userId: null });

      const res = await getRequest();

      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ error: "Unauthorized" });
      expect(mockGetUserByClerkIdServer).not.toHaveBeenCalled();
    });

    it("POST returns 401 when unauthenticated", async () => {
      mockAuth.mockResolvedValueOnce({ userId: null });

      const res = await postBody({ email: "canonical@example.com" });

      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ error: "Unauthorized" });
      expect(mockCreateOrUpdateUserServer).not.toHaveBeenCalled();
    });
  });

  describe("owner scoping", () => {
    it("GET returns 403 when clerkId query param differs from auth userId", async () => {
      const res = await getRequest(
        "http://localhost/api/users?clerkId=someone-else",
      );

      expect(res.status).toBe(403);
      expect(await res.json()).toEqual({
        error: "Cannot read another user",
      });
      expect(mockGetUserByClerkIdServer).not.toHaveBeenCalled();
    });

    it("POST returns 403 when body.clerkId differs from auth userId", async () => {
      const res = await postBody({
        clerkId: "someone-else",
        email: "canonical@example.com",
        name: "Test User",
      });

      expect(res.status).toBe(403);
      expect(await res.json()).toEqual({
        error: "Cannot modify another user",
      });
      expect(mockCreateOrUpdateUserServer).not.toHaveBeenCalled();
    });
  });

  describe("POST validation and normalization", () => {
    it("rejects malformed JSON with 400", async () => {
      const res = await postUsers(
        makeRequest("http://localhost/api/users", {
          method: "POST",
          rawBody: "{not valid json",
        }),
      );

      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: "Invalid request body" });
      expect(mockCreateOrUpdateUserServer).not.toHaveBeenCalled();
    });

    it("rejects invalid profile values with 400", async () => {
      const badAge = await postBody({
        email: "canonical@example.com",
        age: 200,
      });
      expect(badAge.status).toBe(400);
      const badAgeData = await badAge.json();
      expect(badAgeData.error).toMatch(/Age must be/);
      expect(badAgeData.errors).toEqual(
        expect.arrayContaining([expect.stringMatching(/Age must be/)]),
      );

      const badGoal = await postBody({
        email: "canonical@example.com",
        goals: "Become a wizard",
      });
      expect(badGoal.status).toBe(400);
      expect((await badGoal.json()).error).toMatch(/Unknown fitness goal/);

      const badDiet = await postBody({
        email: "canonical@example.com",
        diet_preference: "None, Vegan",
      });
      expect(badDiet.status).toBe(400);
      expect((await badDiet.json()).error).toMatch(
        /None cannot be combined/,
      );

      expect(mockCreateOrUpdateUserServer).not.toHaveBeenCalled();
      expect(mockInvalidateUserCache).not.toHaveBeenCalled();
    });

    it("rejects missing or invalid email with 400", async () => {
      mockClerkGetUser.mockResolvedValueOnce({
        primaryEmailAddressId: null,
        emailAddresses: [],
      });

      const missing = await postBody({ name: "Test User" });
      expect(missing.status).toBe(400);
      expect(await missing.json()).toEqual({ error: "email is required" });

      mockClerkGetUser.mockResolvedValueOnce({
        primaryEmailAddressId: null,
        emailAddresses: [],
      });

      const invalid = await postBody({
        name: "Test User",
        email: "not-an-email",
      });
      expect(invalid.status).toBe(400);
      expect(await invalid.json()).toEqual({ error: "email is required" });

      expect(mockCreateOrUpdateUserServer).not.toHaveBeenCalled();
    });

    it("normalizes profile data, binds clerkId to auth user, invalidates cache, and returns sanitized user", async () => {
      mockCreateOrUpdateUserServer.mockResolvedValue({
        ...storedUser,
        email: "canonical@example.com",
        name: "Test User",
        sex: "Male",
        activityLevel: "Very Active",
        goals: "Lose Weight, Build Muscle",
        diet_preference: "Vegan, Vegetarian",
      });

      const res = await postBody({
        email: "stale-body-email@example.com",
        name: "  Test User  ",
        age: 30,
        weight: 80.5,
        height: 180,
        sex: "male",
        activityLevel: "very active",
        goals: ["Lose Weight", "Build Muscle", "Lose Weight"],
        diet_preference: "Vegan, vegetarian, Vegan",
      });

      expect(res.status).toBe(200);
      expect(mockCreateOrUpdateUserServer).toHaveBeenCalledTimes(1);
      expect(mockCreateOrUpdateUserServer).toHaveBeenCalledWith({
        clerkId: AUTH_USER_ID,
        email: "canonical@example.com",
        name: "Test User",
        age: 30,
        weight: 80.5,
        height: 180,
        sex: "Male",
        activityLevel: "Very Active",
        goals: "Lose Weight, Build Muscle",
        diet_preference: "Vegan, Vegetarian",
      });
      expect(mockInvalidateUserCache).toHaveBeenCalledWith("db-user-1");

      const data = await res.json();
      expect(data.id).toBeUndefined();
      expect(data.createdAt).toBeUndefined();
      expect(data.updatedAt).toBeUndefined();
      expect(Object.keys(data).sort()).toEqual(serializedKeys);
      expect(data).toMatchObject({
        clerkId: AUTH_USER_ID,
        email: "canonical@example.com",
        name: "Test User",
        sex: "Male",
        activityLevel: "Very Active",
        goals: "Lose Weight, Build Muscle",
        diet_preference: "Vegan, Vegetarian",
      });
    });
  });

  describe("GET", () => {
    it("returns sanitized user and omits internal fields", async () => {
      mockGetUserByClerkIdServer.mockResolvedValue(storedUser);

      const res = await getRequest();

      expect(res.status).toBe(200);
      expect(mockGetUserByClerkIdServer).toHaveBeenCalledWith(AUTH_USER_ID);
      const data = await res.json();
      expect(data.exists).toBe(true);
      expect(data.user.id).toBeUndefined();
      expect(data.user.createdAt).toBeUndefined();
      expect(data.user.updatedAt).toBeUndefined();
      expect(Object.keys(data.user).sort()).toEqual(serializedKeys);
      expect(data.user).toEqual({
        clerkId: AUTH_USER_ID,
        email: "canonical@example.com",
        name: "Test User",
        age: 30,
        weight: 80,
        height: 180,
        sex: "Male",
        activityLevel: "Moderately Active",
        goals: "Lose Weight",
        diet_preference: "Vegetarian",
      });
    });

    it("returns 404 when user is missing", async () => {
      mockGetUserByClerkIdServer.mockResolvedValue(null);

      const res = await getRequest();

      expect(res.status).toBe(404);
      expect(await res.json()).toEqual({ exists: false });
    });
  });
});

export {};
