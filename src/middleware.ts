import { REFERRAL_COOKIE, referralCode } from "./app/referrals";
import { NextRequest, NextResponse, type NextFetchEvent } from "next/server";
import { PROCPA_COOKIE, PROCPA_COOKIE_AGE, PROCPA_SOURCE, procpaClickId } from "./app/procpa";

export function middleware(request: NextRequest, event?: NextFetchEvent) {
  const response = NextResponse.next();
  const ref = referralCode(request.nextUrl.searchParams.get("ref"));
  if (request.method === "GET" && ref && !request.headers.has("rsc")) {
    response.cookies.set(REFERRAL_COOKIE, ref, {
      httpOnly: true, secure: request.nextUrl.protocol === "https:",
      sameSite: "lax", path: "/", maxAge: 90 * 86400,
    });
    response.headers.set("Cache-Control", "private, no-store");
    const token = (process.env.APPLICATION_REQUEST_PROXY_TOKEN || process.env.BOT_API_SERVICE_TOKEN ||
      process.env.AUTH_TOKEN || "").replace(/^Bearer\s+/i, "").trim();
    if (token && event) {
      event.waitUntil(fetch(process.env.APPLICATION_REQUEST_PROXY_URL || "https://bot.innoprog.ru/application/request", {
        method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json",
          Origin: "https://innoprog.ru", Referer: "https://innoprog.ru/" },
        body: JSON.stringify({ referral_visit: ref }), redirect: "error",
      }).catch(() => undefined));
    }
  }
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
  }, {
    source: "/((?!api/|_next/|.*\\.).*)",
    has: [{ type: "query", key: "ref" }],
    missing: [{ type: "header", key: "next-router-prefetch" }, { type: "header", key: "purpose", value: "prefetch" }],
  }],
};
