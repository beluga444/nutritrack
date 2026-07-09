import { getUserFromCookie, getOrCreateProfile } from "@/lib/auth";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// GET /api/auth/me — get current user info
export async function GET() {
  const user = await getUserFromCookie();

  if (!user) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  const profile = await getOrCreateProfile(user.id);

  return NextResponse.json({
    authenticated: true,
    id: user.id,
    code: user.code,
    profile,
  });
}
