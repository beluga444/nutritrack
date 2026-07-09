import { NextResponse } from "next/server";
import { cookies } from "next/headers";

// POST /api/auth/logout — clear session
export async function POST() {
  const cookieStore = await cookies();
  cookieStore.delete("nutritrack_user_id");
  return NextResponse.json({ success: true });
}
