export {};

const mockPrisma: Record<string, any> = {
  user: { findUnique: jest.fn() },
  exerciseActivity: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    deleteMany: jest.fn(),
  },
};

jest.mock("../src/lib/prisma", () => ({ prisma: mockPrisma }));

const mockInvalidateUserCache = jest.fn(async () => undefined);
jest.mock("../src/lib/redis", () => ({
  invalidateUserCache: (...args: unknown[]) =>
    mockInvalidateUserCache(...(args as [])),
}));

const mockResolveActivityVisualDataUrl = jest.fn();
jest.mock("../src/lib/activityVisual", () => ({
  resolveActivityVisualDataUrl: (...args: unknown[]) =>
    mockResolveActivityVisualDataUrl(...(args as [])),
}));

const mockAuth = jest.fn();
jest.mock("@clerk/nextjs/server", () => ({ auth: () => mockAuth() }));

const {
  GET: getActivities,
  POST: createActivity,
} = require("../src/app/api/exercise-activities/route");
const {
  PATCH: patchActivity,
  DELETE: deleteActivity,
} = require("../src/app/api/exercise-activities/[id]/route");
const { POST: resolveActivityVisual } = require(
  "../src/app/api/exercise-activities/[id]/visual/route",
);

const profile = {
  id: "user-1",
  clerkId: "test-user",
  preferences: { timezone: "UTC" },
};

const activityRow = (overrides: Record<string, unknown> = {}) => ({
  id: "activity-1",
  userId: "user-1",
  date: "2026-12-30",
  title: "Morning run",
  durationMinutes: 30,
  intensity: "moderate",
  replacesPlan: false,
  visualDataUrl: null,
  createdAt: new Date("2026-12-30T07:00:00.000Z"),
  updatedAt: new Date("2026-12-30T08:00:00.000Z"),
  ...overrides,
});

const getRequest = (query = "") =>
  new Request(`http://localhost/api/exercise-activities${query}`) as any;

const postRequest = (body: unknown, url = "http://localhost/api/exercise-activities") =>
  new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }) as any;

const idParams = (id = "activity-1") => ({ params: Promise.resolve({ id }) });

const patchRequest = (body: unknown, id = "activity-1") =>
  patchActivity(
    new Request(`http://localhost/api/exercise-activities/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }) as any,
    idParams(id),
  );

const deleteRequest = (id = "activity-1") =>
  deleteActivity(
    new Request(`http://localhost/api/exercise-activities/${id}`, {
      method: "DELETE",
    }) as any,
    idParams(id),
  );

const visualRequest = (id = "activity-1") =>
  resolveActivityVisual(
    new Request(`http://localhost/api/exercise-activities/${id}/visual`, {
      method: "POST",
    }) as any,
    idParams(id),
  );

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers();
  jest.setSystemTime(new Date("2026-12-30T23:30:00.000Z"));
  mockAuth.mockResolvedValue({ userId: "test-user" });
  mockPrisma.user.findUnique.mockResolvedValue(profile);
  mockPrisma.exerciseActivity.findMany.mockResolvedValue([]);
  mockPrisma.exerciseActivity.findFirst.mockResolvedValue(activityRow());
  mockPrisma.exerciseActivity.create.mockImplementation(async ({ data }: any) =>
    activityRow(data),
  );
  mockPrisma.exerciseActivity.update.mockImplementation(async ({ data }: any) =>
    activityRow(data),
  );
  mockPrisma.exerciseActivity.updateMany.mockResolvedValue({ count: 1 });
  mockPrisma.exerciseActivity.deleteMany.mockResolvedValue({ count: 1 });
  mockInvalidateUserCache.mockResolvedValue(undefined);
  mockResolveActivityVisualDataUrl.mockResolvedValue(
    "data:image/jpeg;base64,AQID",
  );
});

afterEach(() => {
  jest.useRealTimers();
});

describe("GET /api/exercise-activities", () => {
  it("returns 401 unauthenticated and 404 when the user is missing", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    expect((await getActivities(getRequest())).status).toBe(401);

    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    expect((await getActivities(getRequest())).status).toBe(404);
  });

  it("validates date and range query parameters", async () => {
    const badDate = await getActivities(getRequest("?date=30-12-2026"));
    expect(badDate.status).toBe(400);
    expect(await badDate.json()).toEqual({
      error: "date must be YYYY-MM-DD",
    });

    const missingTo = await getActivities(getRequest("?from=2026-12-01"));
    expect(missingTo.status).toBe(400);
    expect(await missingTo.json()).toEqual({
      error: "Both from and to are required",
    });

    const missingFrom = await getActivities(getRequest("?to=2026-12-02"));
    expect(missingFrom.status).toBe(400);

    const badRangeDate = await getActivities(
      getRequest("?from=2026-13-01&to=2026-12-31"),
    );
    expect(badRangeDate.status).toBe(400);
    expect(await badRangeDate.json()).toEqual({
      error: "from and to must be YYYY-MM-DD",
    });

    const reversed = await getActivities(
      getRequest("?from=2026-12-10&to=2026-12-01"),
    );
    expect(reversed.status).toBe(400);
    expect(await reversed.json()).toEqual({
      error: "from must be before or equal to to",
    });

    const tooWide = await getActivities(
      getRequest("?from=2024-01-01&to=2026-12-31"),
    );
    expect(tooWide.status).toBe(400);
    expect(await tooWide.json()).toEqual({
      error: "date range must be 370 days or fewer",
    });

    expect(mockPrisma.exerciseActivity.findMany).not.toHaveBeenCalled();
  });

  it("lists activities for an exact date or a date range", async () => {
    mockPrisma.exerciseActivity.findMany.mockResolvedValueOnce([activityRow()]);
    const byDate = await getActivities(getRequest("?date=2026-12-30"));
    expect(byDate.status).toBe(200);
    expect(await byDate.json()).toEqual({
      activities: [
        {
          id: "activity-1",
          date: "2026-12-30",
          title: "Morning run",
          durationMinutes: 30,
          intensity: "moderate",
          replacesPlan: false,
          visualDataUrl: null,
          createdAt: "2026-12-30T07:00:00.000Z",
          updatedAt: "2026-12-30T08:00:00.000Z",
        },
      ],
    });
    expect(mockPrisma.exerciseActivity.findMany).toHaveBeenCalledWith({
      where: { userId: "user-1", date: "2026-12-30" },
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    });

    mockPrisma.exerciseActivity.findMany.mockResolvedValueOnce([
      activityRow({ id: "activity-2", date: "2026-12-28" }),
    ]);
    const byRange = await getActivities(
      getRequest("?from=2026-12-28&to=2026-12-31"),
    );
    expect(byRange.status).toBe(200);
    expect(mockPrisma.exerciseActivity.findMany).toHaveBeenLastCalledWith({
      where: {
        userId: "user-1",
        date: { gte: "2026-12-28", lte: "2026-12-31" },
      },
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    });
  });

  it("defaults to today in the user's timezone preference", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({
      ...profile,
      preferences: { timezone: "Asia/Tokyo" },
    });
    // 2026-12-30T23:30Z is 2026-12-31 08:30 in Tokyo.
    await getActivities(getRequest());
    expect(mockPrisma.exerciseActivity.findMany).toHaveBeenCalledWith({
      where: { userId: "user-1", date: "2026-12-31" },
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    });
  });
});

describe("POST /api/exercise-activities", () => {
  it("returns 401 unauthenticated and 404 when the user is missing", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    expect(
      (
        await createActivity(
          postRequest({ title: "Run", durationMinutes: 30 }),
        )
      ).status,
    ).toBe(401);

    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    expect(
      (
        await createActivity(
          postRequest({ title: "Run", durationMinutes: 30 }),
        )
      ).status,
    ).toBe(404);
  });

  it("creates an activity with normalized fields and defaults the date to local today", async () => {
    mockPrisma.user.findUnique.mockResolvedValueOnce({
      ...profile,
      preferences: { timezone: "Asia/Kolkata" },
    });
    const res = await createActivity(
      postRequest({
        title: "  Morning run  ",
        durationMinutes: 30,
        intensity: "MODERATE",
        replacesPlan: true,
      }),
    );

    expect(res.status).toBe(201);
    // 2026-12-30T23:30Z is 2026-12-31 05:00 in Kolkata.
    expect(mockPrisma.exerciseActivity.create).toHaveBeenCalledWith({
      data: {
        userId: "user-1",
        date: "2026-12-31",
        title: "Morning run",
        durationMinutes: 30,
        intensity: "moderate",
        replacesPlan: true,
      },
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
    const json = await res.json();
    expect(json.activity).toMatchObject({
      id: "activity-1",
      date: "2026-12-31",
      title: "Morning run",
      durationMinutes: 30,
      intensity: "moderate",
      replacesPlan: true,
    });
  });

  it("allows past dates and rejects future dates using the user's timezone", async () => {
    const past = await createActivity(
      postRequest({
        date: "2026-12-01",
        title: "Evening walk",
        durationMinutes: 20,
      }),
    );
    expect(past.status).toBe(201);
    expect(mockPrisma.exerciseActivity.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ date: "2026-12-01" }),
    });

    // In UTC, 2026-12-31 is still tomorrow.
    const future = await createActivity(
      postRequest({
        date: "2026-12-31",
        title: "Morning run",
        durationMinutes: 30,
      }),
    );
    expect(future.status).toBe(400);
    expect(await future.json()).toEqual({
      error: "Activities can only be logged for today or past dates",
    });

    mockPrisma.user.findUnique.mockResolvedValueOnce({
      ...profile,
      preferences: { timezone: "Asia/Kolkata" },
    });
    const allowedInKolkata = await createActivity(
      postRequest({
        date: "2026-12-31",
        title: "Morning run",
        durationMinutes: 30,
      }),
    );
    expect(allowedInKolkata.status).toBe(201);
  });

  it("rejects invalid bodies and malformed JSON", async () => {
    const badBody = await createActivity(
      postRequest({ title: " ", durationMinutes: 30 }),
    );
    expect(badBody.status).toBe(400);
    expect(await badBody.json()).toEqual({
      error: "title must not be empty",
    });

    const badDuration = await createActivity(
      postRequest({ title: "Run", durationMinutes: 0 }),
    );
    expect(badDuration.status).toBe(400);

    const malformed = await createActivity(
      new Request("http://localhost/api/exercise-activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{not-json",
      }) as any,
    );
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({ error: "Invalid JSON body" });
    expect(mockPrisma.exerciseActivity.create).not.toHaveBeenCalled();
  });
});

describe("PATCH /api/exercise-activities/[id]", () => {
  it("returns 401, 404 for missing user, and 404 for an unowned activity", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    expect((await patchRequest({ title: "Run" })).status).toBe(401);

    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    expect((await patchRequest({ title: "Run" })).status).toBe(404);

    mockPrisma.exerciseActivity.findFirst.mockResolvedValueOnce(null);
    const missing = await patchRequest({ title: "Run" });
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({ error: "Activity not found" });
    expect(mockPrisma.exerciseActivity.findFirst).toHaveBeenCalledWith({
      where: { id: "activity-1", userId: "user-1" },
    });
    expect(mockPrisma.exerciseActivity.update).not.toHaveBeenCalled();
  });

  it("updates fields and clears visualDataUrl when the title changes", async () => {
    mockPrisma.exerciseActivity.findFirst.mockResolvedValueOnce(
      activityRow({ visualDataUrl: "data:image/jpeg;base64,OLD" }),
    );
    const res = await patchRequest({
      title: "Evening run",
      durationMinutes: 45,
      intensity: "vigorous",
      replacesPlan: true,
    });

    expect(res.status).toBe(200);
    expect(mockPrisma.exerciseActivity.update).toHaveBeenCalledWith({
      where: { id: "activity-1", userId: "user-1" },
      data: {
        title: "Evening run",
        durationMinutes: 45,
        intensity: "vigorous",
        replacesPlan: true,
        visualDataUrl: null,
      },
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
    expect((await res.json()).activity.title).toBe("Evening run");
  });

  it("keeps visualDataUrl when the title is unchanged or omitted", async () => {
    mockPrisma.exerciseActivity.findFirst.mockResolvedValueOnce(
      activityRow({ visualDataUrl: "data:image/jpeg;base64,OLD" }),
    );
    await patchRequest({
      title: "Morning run",
      intensity: "light",
    });
    const sameTitleCall = mockPrisma.exerciseActivity.update.mock.calls[0][0];
    expect(sameTitleCall.data).toEqual({
      title: "Morning run",
      intensity: "light",
    });
    expect(sameTitleCall.data).not.toHaveProperty("visualDataUrl");

    mockPrisma.exerciseActivity.findFirst.mockResolvedValueOnce(
      activityRow({ visualDataUrl: "data:image/jpeg;base64,OLD" }),
    );
    await patchRequest({ durationMinutes: 50 });
    const noTitleCall = mockPrisma.exerciseActivity.update.mock.calls[1][0];
    expect(noTitleCall.data).toEqual({ durationMinutes: 50 });
    expect(noTitleCall.data).not.toHaveProperty("visualDataUrl");
  });

  it("rejects empty and invalid patches", async () => {
    const empty = await patchRequest({});
    expect(empty.status).toBe(400);
    expect(await empty.json()).toEqual({
      error: "No valid fields to update",
    });

    const badTitle = await patchRequest({ title: "   " });
    expect(badTitle.status).toBe(400);

    const malformed = await patchActivity(
      new Request("http://localhost/api/exercise-activities/activity-1", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: "{not-json",
      }) as any,
      idParams(),
    );
    expect(malformed.status).toBe(400);
    expect(await malformed.json()).toEqual({ error: "Invalid JSON body" });
    expect(mockPrisma.exerciseActivity.update).not.toHaveBeenCalled();
  });
});

describe("DELETE /api/exercise-activities/[id]", () => {
  it("returns 401, 404 for missing user, and 404 for an unowned activity", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    expect((await deleteRequest()).status).toBe(401);

    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    expect((await deleteRequest()).status).toBe(404);

    mockPrisma.exerciseActivity.findFirst.mockResolvedValueOnce(null);
    const missing = await deleteRequest();
    expect(missing.status).toBe(404);
    expect(await missing.json()).toEqual({ error: "Activity not found" });
    expect(mockPrisma.exerciseActivity.deleteMany).not.toHaveBeenCalled();
  });

  it("deletes the owned activity and invalidates the cache", async () => {
    const res = await deleteRequest();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true });
    expect(mockPrisma.exerciseActivity.deleteMany).toHaveBeenCalledWith({
      where: { id: "activity-1", userId: "user-1" },
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });
});

describe("POST /api/exercise-activities/[id]/visual", () => {
  it("returns 401, 404 for missing user, 400 for missing id", async () => {
    mockAuth.mockResolvedValueOnce({ userId: null });
    expect((await visualRequest()).status).toBe(401);

    mockPrisma.user.findUnique.mockResolvedValueOnce(null);
    expect((await visualRequest()).status).toBe(404);

    const missingId = await visualRequest("");
    expect(missingId.status).toBe(400);
    expect(await missingId.json()).toEqual({
      error: "Activity id is required",
    });
  });

  it("returns 404 when the activity is not owned", async () => {
    mockPrisma.exerciseActivity.findFirst.mockResolvedValueOnce(null);
    const res = await visualRequest();
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Activity not found" });
    expect(mockResolveActivityVisualDataUrl).not.toHaveBeenCalled();
  });

  it("returns an existing visual without running the lookup", async () => {
    mockPrisma.exerciseActivity.findFirst.mockResolvedValueOnce(
      activityRow({ visualDataUrl: "data:image/png;base64,EXISTING" }),
    );
    const res = await visualRequest();

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      visualDataUrl: "data:image/png;base64,EXISTING",
    });
    expect(mockResolveActivityVisualDataUrl).not.toHaveBeenCalled();
    expect(mockPrisma.exerciseActivity.updateMany).not.toHaveBeenCalled();
    expect(mockInvalidateUserCache).not.toHaveBeenCalled();
  });

  it("resolves, persists, and returns a base64 data URL", async () => {
    mockPrisma.exerciseActivity.findFirst.mockResolvedValueOnce(
      activityRow({ visualDataUrl: null }),
    );
    mockResolveActivityVisualDataUrl.mockResolvedValueOnce(
      "data:image/jpeg;base64,AQID",
    );
    const res = await visualRequest();

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      visualDataUrl: "data:image/jpeg;base64,AQID",
    });
    expect(mockResolveActivityVisualDataUrl).toHaveBeenCalledWith("Morning run");
    expect(mockPrisma.exerciseActivity.updateMany).toHaveBeenCalledWith({
      where: { id: "activity-1", userId: "user-1" },
      data: { visualDataUrl: "data:image/jpeg;base64,AQID" },
    });
    expect(mockInvalidateUserCache).toHaveBeenCalledWith("user-1");
  });

  it("returns null without persisting when no visual is found", async () => {
    mockPrisma.exerciseActivity.findFirst.mockResolvedValueOnce(
      activityRow({ visualDataUrl: null }),
    );
    mockResolveActivityVisualDataUrl.mockResolvedValueOnce(null);
    const res = await visualRequest();

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ visualDataUrl: null });
    expect(mockPrisma.exerciseActivity.updateMany).not.toHaveBeenCalled();
    expect(mockInvalidateUserCache).not.toHaveBeenCalled();
  });
});
