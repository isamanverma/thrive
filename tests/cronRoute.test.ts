const mockRunHourlyJobs = jest.fn();
jest.mock("../src/lib/cronJobs", () => ({
  runHourlyJobs: (...args: unknown[]) => mockRunHourlyJobs(...args),
}));

import { GET } from "../src/app/api/cron/hourly/route";

const originalEnv = { ...process.env };

beforeEach(() => {
  jest.clearAllMocks();
  process.env = { ...originalEnv, CRON_SECRET: "test-cron-secret" };
  mockRunHourlyJobs.mockResolvedValue({
    usersScanned: 3,
    notificationsCreated: 2,
    emailsSent: 1,
    errors: 0,
  });
});

afterAll(() => {
  process.env = originalEnv;
});

const request = (authorization?: string) =>
  new Request("http://localhost/api/cron/hourly", {
    method: "GET",
    headers: authorization ? { authorization } : {},
  }) as any;

describe("GET /api/cron/hourly", () => {
  it("returns 500 when CRON_SECRET is not configured", async () => {
    delete process.env.CRON_SECRET;
    const res = await GET(request("Bearer anything"));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Cron is not configured" });
    expect(mockRunHourlyJobs).not.toHaveBeenCalled();
  });

  it("rejects missing or wrong bearer secrets", async () => {
    expect((await GET(request())).status).toBe(401);
    expect((await GET(request("Bearer wrong"))).status).toBe(401);
    expect((await GET(request("test-cron-secret"))).status).toBe(401);
    expect(mockRunHourlyJobs).not.toHaveBeenCalled();
  });

  it("runs the jobs with the right secret and returns summary", async () => {
    const res = await GET(request("Bearer test-cron-secret"));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      ok: true,
      usersScanned: 3,
      notificationsCreated: 2,
      emailsSent: 1,
      errors: 0,
    });
    expect(mockRunHourlyJobs).toHaveBeenCalledWith(expect.any(Date));
  });

  it("returns 500 when the job runner throws", async () => {
    mockRunHourlyJobs.mockRejectedValueOnce(new Error("boom"));
    const res = await GET(request("Bearer test-cron-secret"));
    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Cron run failed" });
  });
});
