import { db } from "@/db";
import { profiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getUserFromCookie, getOrCreateProfile } from "@/lib/auth";
import { calculateBMR, calculateTDEE, calculateMacros } from "@/lib/calculations";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getUserFromCookie();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const profile = await getOrCreateProfile(user.id);

  // Calculate BMR/TDEE if body metrics are set
  let bmr = null;
  let tdee = null;
  let macros = null;
  if (profile.gender && profile.weight && profile.height && profile.age) {
    bmr = calculateBMR(
      profile.gender as "male" | "female",
      profile.weight,
      profile.height,
      profile.age
    );
    tdee = calculateTDEE(
      bmr,
      profile.activityCoefficient || 1.55,
      profile.isPregnant || false,
      profile.isNursing || false,
      profile.pregnancyTrimester || undefined
    );
    macros = calculateMacros(tdee, "maintain");
  }

  return NextResponse.json({
    ...profile,
    code: user.code,
    calculated: macros ? { bmr, tdee, ...macros } : null,
  });
}

export async function PUT(request: Request) {
  const user = await getUserFromCookie();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();

  // Auto-calculate goals if body metrics provided
  let goalsUpdate: Record<string, unknown> = {};
  if (body.gender && body.weight && body.height && body.age) {
    const bmr = calculateBMR(body.gender, body.weight, body.height, body.age);
    const tdee = calculateTDEE(
      bmr,
      body.activityCoefficient || 1.55,
      body.isPregnant || false,
      body.isNursing || false,
      body.pregnancyTrimester || undefined
    );
    const goal = body.goal || "maintain";
    const macros = calculateMacros(tdee, goal);
    goalsUpdate = {
      dailyCaloriesGoal: body.dailyCaloriesGoal || macros.calories,
      dailyProteinGoal: body.dailyProteinGoal || macros.protein,
      dailyFatGoal: body.dailyFatGoal || macros.fat,
      dailyCarbsGoal: body.dailyCarbsGoal || macros.carbs,
      dailyFiberGoal: body.dailyFiberGoal || macros.fiber,
      dailySaltGoal: body.dailySaltGoal || macros.salt,
      dailyWaterGoal: body.dailyWaterGoal || macros.water,
      dailyStepsGoal: body.dailyStepsGoal || 10000,
    };
  }

  const existing = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, user.id))
    .limit(1);

  let result;
  const values = {
    userId: user.id,
    name: body.name,
    gender: body.gender,
    age: body.age,
    height: body.height,
    weight: body.weight,
    bodyFat: body.bodyFat,
    activityCoefficient: body.activityCoefficient,
    isPregnant: body.isPregnant,
    isNursing: body.isNursing,
    pregnancyTrimester: body.pregnancyTrimester,
    ...goalsUpdate,
  };

  if (existing.length === 0) {
    result = await db.insert(profiles).values(values).returning();
  } else {
    result = await db
      .update(profiles)
      .set(values)
      .where(eq(profiles.id, existing[0].id))
      .returning();
  }

  // Return with calculations
  const p = result[0];
  let calculated = null;
  if (p.gender && p.weight && p.height && p.age) {
    const bmr = calculateBMR(p.gender as "male" | "female", p.weight, p.height, p.age);
    const tdee = calculateTDEE(bmr, p.activityCoefficient || 1.55, p.isPregnant || false, p.isNursing || false, p.pregnancyTrimester || undefined);
    const macros = calculateMacros(tdee, "maintain");
    calculated = { bmr, tdee, ...macros };
  }

  return NextResponse.json({ ...p, calculated });
}
