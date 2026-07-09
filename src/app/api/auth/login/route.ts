import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

// POST /api/auth/login — login with anonymous code
export async function POST(request: Request) {
  const { code } = await request.json();

  if (!code || typeof code !== "string") {
    return NextResponse.json({ error: "Код обязателен" }, { status: 400 });
  }

  const user = await db
    .select()
    .from(users)
    .where(eq(users.code, code.trim().toUpperCase()))
    .limit(1);

  if (user.length === 0) {
    return NextResponse.json({ error: "Неверный код" }, { status: 401 });
  }

  const userId = user[0].id;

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
    code: user[0].code,
  });
}
