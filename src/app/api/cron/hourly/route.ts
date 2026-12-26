import { logger } from "@/lib/logger";
import { NextRequest, NextResponse } from "next/server";

import { runHourlyJobs } from "@/lib/cronJobs";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    logger.error("api/cron/hourly", "CRON_SECRET is not configured");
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
    logger.error("api/cron/hourly", "Cron run failed", error);
    return jsonError("Cron run failed", 500);
  }
}
