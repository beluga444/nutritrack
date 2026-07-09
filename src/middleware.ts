import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_ROUTES = [
  "/welcome", "/tg", "/tg-setup",
  "/api/auth", "/api/food-catalog", "/api/seed", "/api/health",
  "/api/download", "/api/tg-webhook", "/api/daily-tracking", "/api/activity-guess",
];
const STATIC_ASSETS = ["/icons", "/manifest.json", "/sw.js", "/favicon"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (STATIC_ASSETS.some((p) => pathname.startsWith(p))) return NextResponse.next();
  if (PUBLIC_ROUTES.some((p) => pathname.startsWith(p))) return NextResponse.next();
  if (pathname.startsWith("/_next")) return NextResponse.next();

  const sessionCookie = request.cookies.get("nutritrack_user_id");
  if (!sessionCookie?.value) {
    const welcomeUrl = new URL("/welcome", request.url);
    return NextResponse.redirect(welcomeUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico).*)"],
};
