import { db } from "@/db";
import { dailyTracking } from "@/db/schema";
import { eq, and } from "drizzle-orm";

// Get or create daily tracking
export async function getOrCreateDailyTracking(userId: number, entryDate: string) {
  const existing = await db
    .select()
    .from(dailyTracking)
    .where(and(eq(dailyTracking.userId, userId), eq(dailyTracking.entryDate, entryDate)))
    .limit(1);

  if (existing.length > 0) return existing[0];

  const inserted = await db
    .insert(dailyTracking)
    .values({ userId, entryDate, waterMl: 0, steps: 0 })
    .returning();
  return inserted[0];
}
