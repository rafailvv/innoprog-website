import { REFERRAL_COOKIE, referralCode } from "../../../referrals";
import { COURSE_PRICING_FORM_ID, coursePricingApplicationNote } from "../../../../imports/shared/standardCoursePricing";
import { FREE_MODULE_FORM_ID, complimentaryCourseLeadLabel, parseComplimentaryCourseLead } from "../../../complimentaryCourseLead";
import { applicationOffer } from "../../../applicationSuccess";
import { ADULT_COURSE_LINKS } from "../../../courseNavigation";
import { REVIEW_ROUTE_TO_KEY } from "../../../seo";
import { NextRequest, NextResponse } from "next/server";
import { PROCPA_COOKIE, PROCPA_SOURCE, procpaClickId } from "../../../procpa";
import { callbackNote, isCallbackWindow, isCallbackTimezone } from "../../../callbackTime";

import { isCompleteLeadPhone, leadPhoneNumber, nationalLeadPhoneDigits } from "../../../leadPhone";

const BOT_APPLICATION_URL =
  process.env.APPLICATION_REQUEST_PROXY_URL || "https://bot.innoprog.ru/application/request";
const BOT_APPLICATION_TOKEN =
  process.env.APPLICATION_REQUEST_PROXY_TOKEN ||
  process.env.BOT_API_SERVICE_TOKEN ||
  process.env.AUTH_TOKEN ||
  "";
const BOT_ALLOWED_ORIGIN = "https://innoprog.ru";
const SMARTCAPTCHA_SERVER_KEY = process.env.SMARTCAPTCHA_SERVER_KEY || "";
const SMARTCAPTCHA_VALIDATE_URL = "https://smartcaptcha.cloud.yandex.ru/validate";

export const runtime = "nodejs";

function getClientIp(req: NextRequest) {
  return (
    req.headers.get("x-real-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
    ""
  );
}

function normalizeSourcePage(rawValue: unknown, fallback: string) {
  const value = String(rawValue || fallback || "").trim();
  if (!value) return BOT_ALLOWED_ORIGIN;

  try {
    const url = new URL(value, BOT_ALLOWED_ORIGIN);
    if (url.hostname !== "innoprog.ru" && url.hostname !== "www.innoprog.ru" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
      return BOT_ALLOWED_ORIGIN;
    }
    url.hash = "";
    url.searchParams.delete("click_id");
    url.searchParams.delete("cpa");
    return url.toString();
  } catch {
    return BOT_ALLOWED_ORIGIN;
  }
}

function normalizeFormId(rawValue: unknown) {
  const value = String(rawValue || "ordinary-application").trim().slice(0, 80);
  return /^[a-z0-9][a-z0-9_-]*$/i.test(value) ? value : "ordinary-application";
}

async function validateCaptcha(token: string, ip: string) {
  if (!SMARTCAPTCHA_SERVER_KEY) {
    return { ok: false, error: "captcha_not_configured" };
  }

  const body = new URLSearchParams({ secret: SMARTCAPTCHA_SERVER_KEY, token });
  if (ip) body.set("ip", ip);

  try {
    const response = await fetch(SMARTCAPTCHA_VALIDATE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(2_000),
      cache: "no-store",
    });
    if (!response.ok) return { ok: false, error: "captcha_service_error" };

    const result = await response.json().catch(() => ({}));
    return result.status === "ok"
      ? { ok: true, error: "" }
      : { ok: false, error: "captcha_failed" };
  } catch {
    return { ok: false, error: "captcha_service_error" };
  }
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: "POST, OPTIONS",
    },
  });
}

export async function POST(req: NextRequest) {
  const submittedAt = new Date();
  try {
    const body = await req.json().catch(() => ({}));
    if (body.callback_window !== undefined && !isCallbackWindow(body.callback_window)) {
      return NextResponse.json({ ok: false, error: "invalid_callback_window" }, { status: 400 });
    }
    const callbackTimezone = body.callback_timezone === "" ? undefined : body.callback_timezone;
    if (callbackTimezone !== undefined && !isCallbackTimezone(callbackTimezone)) {
      return NextResponse.json({ ok: false, error: "invalid_callback_timezone" }, { status: 400 });
    }
    const formId = normalizeFormId(body.form_id);
    const complimentaryCourse = formId === FREE_MODULE_FORM_ID
      ? parseComplimentaryCourseLead(body.complimentary_course)
      : null;
    const applicationContext = typeof body.application_context === "string" ? body.application_context : "";
    if (formId === FREE_MODULE_FORM_ID && (!complimentaryCourse
      || applicationContext.length > 2048 || !/^v2\.[\w-]+\.[\w-]+$/.test(applicationContext))) {
      return NextResponse.json({ ok: false, error: "invalid_free_module_source" }, { status: 400 });
    }

    const pricingNote = formId === COURSE_PRICING_FORM_ID ? coursePricingApplicationNote(body.pricing) : null;
    if (formId === COURSE_PRICING_FORM_ID && !pricingNote) {
      return NextResponse.json({ ok: false, error: "invalid_pricing_application" }, { status: 400 });
    }
    const question = pricingNote ?? String(body.question || "").trim();
    const sourcePage = normalizeSourcePage(body.source_page, req.headers.get("referer") || "");
    const sourcePath = new URL(sourcePage).pathname;
    const courseEnrollment = body.offer_variant === "course-enrollment" && formId === "lead-modal"
      && ADULT_COURSE_LINKS.some(({ href }) => href === sourcePath);
    const storyEnrollment = body.offer_variant === "story-enrollment" && formId === "lead-modal"
      && sourcePath.startsWith("/reviews/") && Object.hasOwn(REVIEW_ROUTE_TO_KEY, sourcePath.slice("/reviews/".length));
    const offer = !pricingNote && (body.offer_variant === "standard" || body.offer_variant === "course-enrollment" || body.offer_variant === "story-enrollment")
      ? applicationOffer(storyEnrollment ? "story-enrollment" : courseEnrollment ? "course-enrollment" : "enrollment")
      : null;
    const clickId = procpaClickId(req.cookies.get(PROCPA_COOKIE)?.value);
    const ref = referralCode(req.cookies.get(REFERRAL_COOKIE)?.value);
    const payload = {
      ...(ref ? { referral_code: ref } : {}),
      ...(clickId ? { cpa: PROCPA_SOURCE, click_id: clickId } : {}),
      name: String(body.name || "").trim(),
      phone: leadPhoneNumber(nationalLeadPhoneDigits(String(body.phone || ""))),
      email: String(body.email || "").trim(),
      question: [question, body.callback_window ? callbackNote(body.callback_window, callbackTimezone, submittedAt) : ""].filter(Boolean).join("\n"),
      personal_data_consent: body.personal_data_consent === true,
      advertising_consent: body.advertising_consent === true,
      source_page: sourcePage,
      site_audience: sourcePath === "/children" || sourcePath.startsWith("/children/") ? "children" : "adults",
      form_id: formId,
      submitted_at: submittedAt.toISOString(),
      client_timezone: isCallbackTimezone(body.client_timezone) ? body.client_timezone : undefined,
      ...offer,
      ...(complimentaryCourse ? {
        application_source: complimentaryCourseLeadLabel(complimentaryCourse),
        application_context: applicationContext,
      } : {}),
    };
    const captchaToken = String(body.captcha_token || "").trim();

    if (
      payload.name.length < 2 ||
      !isCompleteLeadPhone(payload.phone) ||
      !payload.personal_data_consent
    ) {
      return NextResponse.json({ ok: false, error: "invalid_payload" }, { status: 400 });
    }

    if (!captchaToken) {
      return NextResponse.json({ ok: false, error: "captcha_required" }, { status: 400 });
    }

    const captcha = await validateCaptcha(captchaToken, getClientIp(req));
    if (!captcha.ok) {
      const status = captcha.error === "captcha_not_configured" ? 503 : 403;
      return NextResponse.json({ ok: false, error: captcha.error }, { status });
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Origin: BOT_ALLOWED_ORIGIN,
      Referer: `${BOT_ALLOWED_ORIGIN}/`,
    };
    const clientIp = getClientIp(req);
    const userAgent = req.headers.get("user-agent")?.trim();
    if (clientIp) {
      headers["X-Real-IP"] = clientIp;
      headers["X-Forwarded-For"] = clientIp;
    }
    if (userAgent) headers["User-Agent"] = userAgent;
    const normalizedToken = BOT_APPLICATION_TOKEN.replace(/^Bearer\s+/i, "").trim();
    if ((clickId || ref) && !normalizedToken) {
      return NextResponse.json({ ok: false, error: "attribution_auth_not_configured" }, { status: 503 });
    }
    if (normalizedToken) {
      headers.Authorization = `Bearer ${normalizedToken}`;
    }

    const botResponse = await fetch(BOT_APPLICATION_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    const acceptance = botResponse.ok ? await botResponse.json().catch(() => null) : null;
    if (acceptance?.ok !== true) {
      return NextResponse.json({ ok: false, error: "bot_request_failed" }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "internal_error" }, { status: 500 });
  }
}
