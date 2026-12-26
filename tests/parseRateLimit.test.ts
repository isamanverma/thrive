import {
  checkParseRateLimit,
  getTrackedParseRateLimitUsers,
  PARSE_RATE_LIMIT_MAX_USERS,
  resetParseRateLimit,
} from "../src/lib/parseRateLimit";

const BASE_TIME = new Date("2026-12-26T12:00:00.000Z").getTime();
const FIVE_MINUTES_MS = 5 * 60 * 1000;

describe("parseRateLimit", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(BASE_TIME);
    resetParseRateLimit();
  });

  afterEach(() => {
    resetParseRateLimit();
    jest.useRealTimers();
  });

  it("allows 10 requests, blocks the 11th with retryAfter, and allows again after 5 minutes", () => {
    for (let i = 0; i < 10; i += 1) {
      expect(checkParseRateLimit("user-1")).toEqual({ ok: true });
    }

    const blocked = checkParseRateLimit("user-1");
    expect(blocked.ok).toBe(false);
    expect(blocked.retryAfter).toBe(300);

    jest.setSystemTime(BASE_TIME + FIVE_MINUTES_MS);
    expect(checkParseRateLimit("user-1")).toEqual({ ok: true });
  });

  it("evicts idle users once they expire and time past the sweep interval", () => {
    expect(checkParseRateLimit("idle")).toEqual({ ok: true });
    expect(checkParseRateLimit("active")).toEqual({ ok: true });
    expect(getTrackedParseRateLimitUsers()).toBe(2);

    // Past the 60s sweep interval, but idle is still inside the 5 minute window.
    jest.setSystemTime(BASE_TIME + 61_000);
    expect(checkParseRateLimit("active")).toEqual({ ok: true });
    expect(getTrackedParseRateLimitUsers()).toBe(2);

    // Past the 5 minute window: idle has no timestamps left and is swept.
    jest.setSystemTime(BASE_TIME + FIVE_MINUTES_MS + 1_000);
    expect(checkParseRateLimit("active")).toEqual({ ok: true });
    expect(getTrackedParseRateLimitUsers()).toBe(1);
  });

  it("caps tracked users when more than the limit are active", () => {
    for (let i = 0; i <= PARSE_RATE_LIMIT_MAX_USERS; i += 1) {
      expect(checkParseRateLimit(`user-${i}`).ok).toBe(true);
    }
    expect(getTrackedParseRateLimitUsers()).toBe(PARSE_RATE_LIMIT_MAX_USERS);
    // The most recently active user remains tracked and can still be rate-limited.
    for (let i = 1; i < 10; i += 1) {
      expect(
        checkParseRateLimit(`user-${PARSE_RATE_LIMIT_MAX_USERS}`).ok,
      ).toBe(true);
    }
    expect(
      checkParseRateLimit(`user-${PARSE_RATE_LIMIT_MAX_USERS}`).ok,
    ).toBe(false);
  });

  it("resetParseRateLimit clears tracked users and counters", () => {
    expect(checkParseRateLimit("user-a")).toEqual({ ok: true });
    expect(checkParseRateLimit("user-b")).toEqual({ ok: true });
    expect(getTrackedParseRateLimitUsers()).toBe(2);

    resetParseRateLimit();
    expect(getTrackedParseRateLimitUsers()).toBe(0);

    for (let i = 0; i < 10; i += 1) {
      expect(checkParseRateLimit("user-a")).toEqual({ ok: true });
    }
    expect(checkParseRateLimit("user-a").ok).toBe(false);
  });
});
