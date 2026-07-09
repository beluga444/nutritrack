import { db } from "@/db";
import { users, profiles } from "@/db/schema";
import { generateCode } from "@/lib/auth";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";

// POST /api/auth/register — create new anonymous user
export async function POST() {
  // Generate unique code
  let code = generateCode();
  let attempts = 0;
  while (attempts < 10) {
    const existing = await db.select().from(users).where(eq(users.code, code)).limit(1);
    if (existing.length === 0) break;
    code = generateCode();
    attempts++;
  }

  // Create user
  const newUser = await db
    .insert(users)
    .values({ code })
    .returning();

  const userId = newUser[0].id;

  // Create default profile
  await db.insert(profiles).values({
    userId,
    name: "Пользователь",
    dailyCaloriesGoal: 2000,
    dailyProteinGoal: 150,
    dailyFatGoal: 65,
    dailyCarbsGoal: 250,
  });

  // Set session cookie
  const cookieStore = await cookies();
  cookieStore.set("nutritrack_user_id", String(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365, // 1 year
    path: "/",
  });

  return NextResponse.json({
    id: userId,
    code: newUser[0].code,
  });
}
