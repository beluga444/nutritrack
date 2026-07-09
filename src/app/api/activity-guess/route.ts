import { guessActivityFromText } from "@/lib/calculations";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// POST /api/activity-guess — guess activity coefficient from text
export async function POST(request: Request) {
  const { text } = await request.json();
  if (!text) return NextResponse.json({ error: "text required" }, { status: 400 });

  const result = guessActivityFromText(text);
  return NextResponse.json(result);
}
