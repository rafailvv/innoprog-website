import { NextRequest, NextResponse } from "next/server";
import { PROCPA_COOKIE, PROCPA_COOKIE_AGE, PROCPA_SOURCE, procpaClickId } from "./app/procpa";

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const clickId = procpaClickId(request.nextUrl.searchParams.get("click_id"));
  const cpa = request.nextUrl.searchParams.get("cpa");
  if (request.method === "GET" && clickId && (cpa === null || cpa === PROCPA_SOURCE)) {
    response.cookies.set(PROCPA_COOKIE, clickId, {
      httpOnly: true,
      secure: request.nextUrl.protocol === "https:",
      sameSite: "lax",
      path: "/",
      maxAge: PROCPA_COOKIE_AGE,
    });
    response.headers.set("Cache-Control", "private, no-store");
  }
  return response;
}

export const config = {
  matcher: [{
    source: "/((?!api/|_next/|.*\\.).*)",
    has: [{ type: "query", key: "click_id" }],
    missing: [{ type: "header", key: "next-router-prefetch" }, { type: "header", key: "purpose", value: "prefetch" }],
  }],
};
