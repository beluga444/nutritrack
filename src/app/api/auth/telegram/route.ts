import { db } from "@/db";
import { users, profiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getOrCreateProfile } from "@/lib/auth";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

// POST /api/auth/telegram — login/register via Telegram user ID
export async function POST(request: Request) {
  const body = await request.json();
  const { telegramId, firstName, lastName, username } = body;

  if (!telegramId) {
    return NextResponse.json({ error: "telegramId required" }, { status: 400 });
  }

  // Use "TG-{id}" as the code for Telegram users
  const code = `TG-${telegramId}`;

  // Find or create user by code
  let user = await db.select().from(users).where(eq(users.code, code)).limit(1);

  if (user.length === 0) {
    // Create new user for this Telegram account
    const newUser = await db
      .insert(users)
      .values({ code })
      .returning();

    const userId = newUser[0].id;

    // Create profile with Telegram name
    const displayName = firstName
      ? `${firstName}${lastName ? " " + lastName : ""}`
      : "Пользователь";

    await db.insert(profiles).values({
      userId,
      name: displayName,
      dailyCaloriesGoal: 2000,
      dailyProteinGoal: 150,
      dailyFatGoal: 65,
      dailyCarbsGoal: 250,
    });

    user = newUser;
  }

  // Update profile name if changed in Telegram
  const profile = await getOrCreateProfile(user[0].id);
  const displayName = firstName
    ? `${firstName}${lastName ? " " + lastName : ""}`
    : profile.name;

  if (displayName !== profile.name) {
    const { profiles: profilesTable } = await import("@/db/schema");
    await db
      .update(profilesTable)
      .set({ name: displayName })
      .where(eq(profilesTable.userId, user[0].id));
  }

  // Set session cookie
  const cookieStore = await cookies();
  cookieStore.set("nutritrack_user_id", String(user[0].id), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });

  return NextResponse.json({
    id: user[0].id,
    code: user[0].code,
    name: displayName,
    username: username || null,
  });
}
