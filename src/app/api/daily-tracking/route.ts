import { db } from "@/db";
import { dailyTracking } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { getUserFromCookie, getOrCreateProfile } from "@/lib/auth";
import { getOrCreateDailyTracking } from "@/lib/db-queries";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// GET /api/daily-tracking?date=YYYY-MM-DD
export async function GET(request: Request) {
  const user = await getUserFromCookie();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  if (!date) return NextResponse.json({ error: "date required" }, { status: 400 });

  const tracking = await getOrCreateDailyTracking(user.id, date);
  return NextResponse.json(tracking);
}

// POST /api/daily-tracking — update water/steps/weight
export async function POST(request: Request) {
  const user = await getUserFromCookie();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { entryDate, waterMl, steps, weightKg } = body;

  if (!entryDate) return NextResponse.json({ error: "entryDate required" }, { status: 400 });

  const existing = await getOrCreateDailyTracking(user.id, entryDate);

  const result = await db
    .update(dailyTracking)
    .set({
      waterMl: waterMl !== undefined ? waterMl : existing.waterMl,
      steps: steps !== undefined ? steps : existing.steps,
      weightKg: weightKg !== undefined ? weightKg : existing.weightKg,
    })
    .where(eq(dailyTracking.id, existing.id))
    .returning();

  return NextResponse.json(result[0]);
}
