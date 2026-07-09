import { db } from "@/db";
import { foodEntries } from "@/db/schema";
import { eq, and, gte, lte, sql } from "drizzle-orm";
import { getUserFromCookie } from "@/lib/auth";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// GET /api/stats?date=YYYY-MM-DD or ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
export async function GET(request: Request) {
  const user = await getUserFromCookie();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  if (startDate && endDate) {
    const result = await db
      .select({
        entryDate: foodEntries.entryDate,
        totalCalories: sql<number>`ROUND(CAST(SUM(${foodEntries.calories}) AS numeric), 1)`,
        totalProtein: sql<number>`ROUND(CAST(SUM(${foodEntries.protein}) AS numeric), 1)`,
        totalFat: sql<number>`ROUND(CAST(SUM(${foodEntries.fat}) AS numeric), 1)`,
        totalCarbs: sql<number>`ROUND(CAST(SUM(${foodEntries.carbs}) AS numeric), 1)`,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(foodEntries)
      .where(
        and(
          eq(foodEntries.userId, user.id),
          gte(foodEntries.entryDate, startDate),
          lte(foodEntries.entryDate, endDate)
        )
      )
      .groupBy(foodEntries.entryDate)
      .orderBy(sql`${foodEntries.entryDate} DESC`);

    return NextResponse.json(result);
  }

  if (date) {
    const result = await db
      .select({
        mealType: foodEntries.mealType,
        totalCalories: sql<number>`ROUND(CAST(SUM(${foodEntries.calories}) AS numeric), 1)`,
        totalProtein: sql<number>`ROUND(CAST(SUM(${foodEntries.protein}) AS numeric), 1)`,
        totalFat: sql<number>`ROUND(CAST(SUM(${foodEntries.fat}) AS numeric), 1)`,
        totalCarbs: sql<number>`ROUND(CAST(SUM(${foodEntries.carbs}) AS numeric), 1)`,
        count: sql<number>`COUNT(*)::int`,
      })
      .from(foodEntries)
      .where(
        and(eq(foodEntries.userId, user.id), eq(foodEntries.entryDate, date))
      )
      .groupBy(foodEntries.mealType);

    return NextResponse.json(result);
  }

  return NextResponse.json({ error: "date or startDate/endDate required" }, { status: 400 });
}
