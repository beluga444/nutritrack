import { db } from "@/db";
import { foodEntries } from "@/db/schema";
import { eq, and, gte, lte, desc, sql } from "drizzle-orm";
import { getUserFromCookie } from "@/lib/auth";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getUserFromCookie();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");

  if (startDate && endDate) {
    const entries = await db.select().from(foodEntries)
      .where(and(eq(foodEntries.userId, user.id), gte(foodEntries.entryDate, startDate), lte(foodEntries.entryDate, endDate)))
      .orderBy(desc(foodEntries.entryDate), desc(foodEntries.createdAt));
    return NextResponse.json(entries);
  }
  if (date) {
    const entries = await db.select().from(foodEntries)
      .where(and(eq(foodEntries.userId, user.id), eq(foodEntries.entryDate, date)))
      .orderBy(desc(foodEntries.createdAt));
    return NextResponse.json(entries);
  }
  const entries = await db.select().from(foodEntries)
    .where(eq(foodEntries.userId, user.id))
    .orderBy(desc(foodEntries.entryDate), desc(foodEntries.createdAt));
  return NextResponse.json(entries);
}

export async function POST(request: Request) {
  const user = await getUserFromCookie();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const result = await db.insert(foodEntries).values({
    userId: user.id,
    foodName: body.foodName,
    calories: body.calories,
    protein: body.protein,
    fat: body.fat,
    carbs: body.carbs,
    fiber: body.fiber || 0,
    salt: body.salt || 0,
    water: body.water || 0,
    grams: body.grams || 100,
    mealType: body.mealType || "snack",
    entryDate: body.entryDate,
  }).returning();

  return NextResponse.json(result[0], { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await getUserFromCookie();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  const entry = await db.select().from(foodEntries)
    .where(and(eq(foodEntries.id, Number(id)), eq(foodEntries.userId, user.id))).limit(1);
  if (entry.length === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db.delete(foodEntries).where(eq(foodEntries.id, Number(id)));
  return NextResponse.json({ success: true });
}
