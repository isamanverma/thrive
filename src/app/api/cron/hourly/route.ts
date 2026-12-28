import { NextRequest, NextResponse } from "next/server";

import { logAppEvent } from "@/lib/appLogs";
import { runHourlyJobs } from "@/lib/cronJobs";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  const startedAt = Date.now();
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    logAppEvent({
      level: "error",
      event: "cron.config_missing",
      scope: "api/cron/hourly",
      message: "CRON_SECRET is not configured",
      route: "/api/cron/hourly",
      method: "GET",
      statusCode: 500,
      durationMs: Date.now() - startedAt,
    });
    return jsonError("Cron is not configured", 500);
  }
  const authorization = request.headers.get("authorization") ?? "";
  if (authorization !== `Bearer ${secret}`) {
    return jsonError("Unauthorized", 401);
  }

  try {
    const summary = await runHourlyJobs(new Date());
    return NextResponse.json({ ok: true, ...summary });
  } catch (error) {
    logAppEvent({
      level: "error",
      event: "cron.run_failed",
      scope: "api/cron/hourly",
      message: "Cron run failed",
      error,
      route: "/api/cron/hourly",
      method: "GET",
      statusCode: 500,
      durationMs: Date.now() - startedAt,
    });
    return jsonError("Cron run failed", 500);
  }
}
