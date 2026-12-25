import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const validPayload = {
  name: "Иван Иванов",
  phone: "+7 999 123-45-67",
  email: "ivan@example.com",
  personal_data_consent: true,
  captcha_token: "captcha-token",
};

function request(body: Record<string, unknown>, cookie = "") {
  return new NextRequest("https://innoprog.ru/api/application/request", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(cookie ? { Cookie: cookie } : {}),
      "X-Forwarded-For": "203.0.113.7, 127.0.0.1",
      "X-Real-IP": "198.51.100.9",
      "User-Agent": "Mozilla/5.0 Consent Test",
      Referer: "https://innoprog.ru/python-course?utm_source=test",
    },
    body: JSON.stringify(body),
  });
}

afterEach(() => {
  delete process.env.SMARTCAPTCHA_SERVER_KEY;
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("application request SmartCaptcha protection", () => {
  it.each(["+90 512 345 67", "+7 701 123-45-67", "+7 600 123-45-67", "+7 999 123-45-678"])(
    "rejects unsupported callback phone %s before contacting external services",
    async (phone) => {
      const fetchMock = vi.spyOn(globalThis, "fetch");
      const { POST } = await import("./route");
      const response = await POST(request({ ...validPayload, phone }));

      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({ error: "invalid_payload" });
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("rejects a submission without a captcha token", async () => {
    process.env.SMARTCAPTCHA_SERVER_KEY = "server-secret";
    const { POST } = await import("./route");

    const response = await POST(
      request({ ...validPayload, captcha_token: "" }),
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: "captcha_required" });
  });

  it("fails closed when the server key is not configured", async () => {
    const { POST } = await import("./route");

    const response = await POST(request(validPayload));

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      error: "captcha_not_configured",
    });
  });

  it("validates the token and forwards only the normalized lead payload", async () => {
    process.env.SMARTCAPTCHA_SERVER_KEY = "server-secret";
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ status: "ok" }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    const { POST } = await import("./route");

    const response = await POST(request(validPayload));

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "https://smartcaptcha.cloud.yandex.ru/validate",
      expect.objectContaining({ method: "POST", cache: "no-store" }),
    );
    const validationBody = fetchMock.mock.calls[0][1]?.body as URLSearchParams;
    expect(validationBody.get("secret")).toBe("server-secret");
    expect(validationBody.get("token")).toBe("captcha-token");
    expect(validationBody.get("ip")).toBe("198.51.100.9");

    const forwardedBody = JSON.parse(String(fetchMock.mock.calls[1][1]?.body));
    expect(forwardedBody).toMatchObject({
      name: "Иван Иванов",
      phone: "+79991234567",
      personal_data_consent: true,
      source_page: "https://innoprog.ru/python-course?utm_source=test",
      form_id: "ordinary-application",
    });
    expect(forwardedBody).not.toHaveProperty("captcha_token");
    expect(fetchMock.mock.calls[1][1]?.headers).toMatchObject({
      "X-Real-IP": "198.51.100.9",
      "X-Forwarded-For": "198.51.100.9",
      "User-Agent": "Mozilla/5.0 Consent Test",
    });
  });
});

describe("Telegram application audience", () => {
  it.each([
    ["https://innoprog.ru/children/school", "children"],
    ["http://localhost:3210/children/stories/amir", "children"],
    ["https://innoprog.ru/children", "children"],
    ["https://innoprog.ru/python-course", "adults"],
    ["https://innoprog.ru/children-other", "adults"],
    ["https://example.com/children/school", "adults"],
  ])("classifies %s on the server as %s", async (source, expected) => {
    process.env.SMARTCAPTCHA_SERVER_KEY = "test-key";
    const mock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ status: "ok" }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    const { POST } = await import("./route");
    const response = await POST(
      request({
        ...validPayload,
        source_page: source,
        site_audience: "untrusted-client-label",
      }),
    );
    expect(response.status).toBe(200);
    expect(JSON.parse(String(mock.mock.calls[1][1]?.body))).toMatchObject({
      site_audience: expected,
    });
  });
});

describe("callback preferences", () => {
  it.each(["10:00–12:00", "18:00–20:00", "anytime"])("includes %s and Moscow timezone in the administrator message", async (callback_window) => {
    process.env.SMARTCAPTCHA_SERVER_KEY = "test-key";
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ status: "ok" }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    const { POST } = await import("./route");
    const response = await POST(request({ ...validPayload, question: "Хочу узнать о программе", callback_window }));
    expect(response.status).toBe(200);
    const forwarded = JSON.parse(String(fetchMock.mock.calls[1][1]?.body));
    expect(forwarded.question).toBe(`Хочу узнать о программе\nУдобное время для звонка: ${callback_window === "anytime" ? "любое время" : callback_window} (по Москве)`);
  });

  it("rejects an unsupported interval before contacting external services", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const { POST } = await import("./route");
    const response = await POST(request({ ...validPayload, callback_window: "03:00–19:00" }));
    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

it("forwards the local preference and an explicit Moscow conversion", async () => {
  process.env.SMARTCAPTCHA_SERVER_KEY = "test-key";
  const mock = vi.spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ status: "ok" }))
    .mockResolvedValueOnce(Response.json({ ok: true }));
  const { POST } = await import("./route");
  const response = await POST(request({ ...validPayload, callback_window: "14:00–16:00", callback_timezone: "Asia/Yekaterinburg" }));
  expect(response.status).toBe(200);
  expect(JSON.parse(String(mock.mock.calls[1][1]?.body)).question).toBe("Удобное время для звонка: 14:00–16:00 (местное, МСК+2)\n❗ По Москве: 12:00–14:00");
});

it("rejects an invalid timezone before contacting external services", async () => {
  const mock = vi.spyOn(globalThis, "fetch");
  const { POST } = await import("./route");
  const response = await POST(request({ ...validPayload, callback_window: "14:00–16:00", callback_timezone: "invalid-zone" }));
  expect(response.status).toBe(400);
  expect(mock).not.toHaveBeenCalled();
});

describe("free module application source", () => {
  it.each([
    [{ module: "python-start", page: "lesson", lesson: "Первая программа" },
      "Бесплатник «Первые шаги в Python», урок «Первая программа»"],
    [{ module: "python-start", page: "bonus" },
      "Бесплатник «Первые шаги в Python», страница бонуса, модуль пройден"],
    [{ module: "analytics-start", page: "lesson", lesson: "Открываем CSV в pandas" },
      "Бесплатник «Первые шаги в аналитике данных», урок «Открываем CSV в pandas»"],
    [{ module: "data-science-start", page: "lesson", lesson: "Первый прогноз" },
      "Бесплатник «Первые шаги в ML», урок «Первый прогноз»"],
    [{ module: "data-science-start", page: "bonus" },
      "Бесплатник «Первые шаги в ML», страница бонуса, модуль пройден"],
    [{ module: "analytics-start", page: "bonus" },
      "Бесплатник «Первые шаги в аналитике данных», страница бонуса, модуль пройден"],
  ])("forwards the source separately from the question for %o", async (source, label) => {
    process.env.SMARTCAPTCHA_SERVER_KEY = "test-key";
    const mock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ status: "ok" }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    const { POST } = await import("./route");

    const response = await POST(request({
      ...validPayload,
      question: "Хочу узнать о программе",
      form_id: "free-module-application",
      complimentary_course: source,
      application_context: "v2.test.signature",
    }));

    expect(response.status).toBe(200);
    expect(JSON.parse(String(mock.mock.calls[1][1]?.body))).toMatchObject({
      question: "Хочу узнать о программе",
      application_source: label,
      application_context: "v2.test.signature",
    });
  });

  it("rejects an invalid free module source", async () => {
    const mock = vi.spyOn(globalThis, "fetch");
    const { POST } = await import("./route");
    const response = await POST(request({
      ...validPayload,
      form_id: "free-module-application",
      complimentary_course: { module: "unknown", page: "bonus" },
    }));

    expect(response.status).toBe(400);
    expect(mock).not.toHaveBeenCalled();
  });
});

it("accepts older forms that send an empty optional callback timezone", async () => {
  process.env.SMARTCAPTCHA_SERVER_KEY = "test-key";
  const fetchMock = vi.spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ status: "ok" }))
    .mockResolvedValueOnce(Response.json({ ok: true }));
  const { POST } = await import("./route");
  const response = await POST(request({ ...validPayload, callback_timezone: "", form_id: "site-trial-application" }));
  expect(response.status).toBe(200);
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

describe("application promotion in notifications", () => {
  it.each([
    ["standard", "lead-modal", "/python-course", "СТАРТ", 5],
    ["course-enrollment", "lead-modal", "/python-course", "БУСТ", 10],
    ["course-enrollment", "lead-modal", "/tariffs", "СТАРТ", 5],
    ["story-enrollment", "lead-modal", "/reviews/kirill", "БУСТ", 10],
    ["story-enrollment", "lead-modal", "/reviews", "СТАРТ", 5],
    ["standard", "children-site-trial-application", "/children/courses/python", "СТАРТ", 5],
  ])("forwards the offered promo and discount for %s via %s on %s", async (offer_variant, form_id, sourcePath, promo_code, discount_percent) => {
    process.env.SMARTCAPTCHA_SERVER_KEY = "test-key";
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ status: "ok" }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    const { POST } = await import("./route");
    const response = await POST(request({
      ...validPayload,
      offer_variant,
      form_id,
      source_page: `https://innoprog.ru${sourcePath}`,
      promo_code: "ignored-client-code",
      discount_percent: 99,
    }));
    expect(response.status).toBe(200);
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toMatchObject({ promo_code, discount_percent });
  });
});

it("forwards the server timestamp and browser timezone independently of the callback slot", async () => {
  process.env.SMARTCAPTCHA_SERVER_KEY = "test-key";
  const fetchMock = vi.spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ status: "ok" }))
    .mockResolvedValueOnce(Response.json({ ok: true }));
  const { POST } = await import("./route");
  const before = Date.now();
  const response = await POST(request({
    ...validPayload,
    client_timezone: "Asia/Yekaterinburg",
    callback_timezone: "Europe/Moscow",
    callback_window: "16:00–18:00",
  }));
  expect(response.status).toBe(200);
  const forwarded = JSON.parse(String(fetchMock.mock.calls[1][1]?.body));
  expect(forwarded.client_timezone).toBe("Asia/Yekaterinburg");
  expect(forwarded.question).toContain("16:00–18:00 (по Москве)");
  expect(Date.parse(forwarded.submitted_at)).toBeGreaterThanOrEqual(before);
  expect(Date.parse(forwarded.submitted_at)).toBeLessThanOrEqual(Date.now());
});

describe("course pricing application", () => {
  const form_id = "course-pricing-application";

  it.each([
    [{ course: "python", payer: "company" }, "Плательщик: Через работодателя, свою компанию или ИП", false],
    [{ course: "python", payer: "self" }, "Плательщик: За свой счёт", true],
    [{ payer: "company" }, "Направление не выбрано", false],
  ])("forwards the course and selected terms to the existing Telegram intake", async (pricing, expected, advertising_consent) => {
    process.env.SMARTCAPTCHA_SERVER_KEY = "test-key";
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ status: "ok" }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    const { POST } = await import("./route");
    const response = await POST(request({ ...validPayload, form_id, pricing, advertising_consent }));
    expect(response.status).toBe(200);
    const payload = JSON.parse(String(fetchMock.mock.calls[1][1]?.body));
    expect(payload).toMatchObject({ form_id, site_audience: "adults", personal_data_consent: true, advertising_consent });
    const hasCourse = "course" in pricing && Boolean(pricing.course);
    expect(payload.question).toContain(hasCourse ? "Направление: Python-разработчик" : "Направление не выбрано");
    expect(payload.question).toContain(expected);
  });

  it.each([
    { personal_data_consent: false },
    { pricing: { course: "python", payer: "invalid" } },
  ])("rejects incomplete or unauthorized input before calling the bot", async (overrides) => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const { POST } = await import("./route");
    const response = await POST(request({ ...validPayload, form_id, pricing: { course: "python", payer: "company" }, ...overrides }));
    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});


describe("ProCPA site attribution", () => {
  it("writes a 30-day server-only cookie on the partner landing page", async () => {
    const { middleware } = await import("../../../../middleware");
    const result = middleware(new NextRequest("https://innoprog.ru/children?cpa=procpa&click_id=affiliate-123"));
    expect(result.headers.get("set-cookie")).toMatch(
      /innoprog_procpa=affiliate-123; Path=\/; Expires=[^;]+; Max-Age=2592000; Secure; HttpOnly; SameSite=lax/i,
    );
    expect(result.headers.get("cache-control")).toBe("private, no-store");
    expect(middleware(new NextRequest("https://innoprog.ru/?click_id=%00")).headers.get("set-cookie")).toBeNull();
    expect(middleware(new NextRequest("https://innoprog.ru/?click_id=legacy-link")).headers.get("set-cookie")).toContain("innoprog_procpa=legacy-link");
    expect(middleware(new NextRequest("https://innoprog.ru/?cpa=other&click_id=other-click")).headers.get("set-cookie")).toBeNull();
    expect(middleware(new NextRequest("https://innoprog.ru/?cpa=procpa")).headers.get("set-cookie")).toBeNull();
  });

  it.each([
    ["innoprog_procpa=affiliate-123", { cpa: "procpa", click_id: "affiliate-123" }],
    ["", {}],
    ["innoprog_procpa=%00", {}],
  ])("forwards the valid landing cookie and ignores submitted attribution fields", async (cookie, attribution) => {
    process.env.SMARTCAPTCHA_SERVER_KEY = "server-secret";
    vi.stubEnv("APPLICATION_REQUEST_PROXY_TOKEN", "test-service-token");
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ status: "ok" }))
      .mockResolvedValueOnce(Response.json({ ok: true }));
    const { POST } = await import("./route");
    const response = await POST(request({
      ...validPayload,
      source_page: "https://innoprog.ru/children?click_id=query-value&cpa=procpa&utm_source=example",
      cpa: "procpa",
      click_id: "forged-body",
    }, cookie));

    expect(response.ok).toBe(true);
    const { cpa, click_id, source_page } = JSON.parse(String(fetchMock.mock.calls[1][1]?.body));
    expect({ ...(cpa ? { cpa } : {}), ...(click_id ? { click_id } : {}) }).toEqual(attribution);
    expect(source_page).toBe("https://innoprog.ru/children?utm_source=example");
  });
});

it("retains the latest invitation for 90 days and forwards it after navigation", async () => {
  vi.stubEnv("SMARTCAPTCHA_SERVER_KEY", "test");
  vi.stubEnv("APPLICATION_REQUEST_PROXY_TOKEN", "test");
  const fetcher = vi.spyOn(globalThis,"fetch").mockImplementation(async () => Response.json({status:"ok",ok:true}));
  const {middleware} = await import("../../../../middleware");
  const landing = middleware(new NextRequest("https://innoprog.ru/children?ref=a7km29",{
    headers:{cookie:"innoprog_invite=PREV12"}
  }), {waitUntil:vi.fn()} as unknown as import("next/server").NextFetchEvent);
  expect(landing.headers.get("set-cookie")).toMatch(/innoprog_invite=A7KM29;.*Max-Age=7776000; Secure; HttpOnly/i);
  expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body))).toEqual({referral_visit:"A7KM29"});
  expect(middleware(new NextRequest("https://innoprog.ru/?ref=oops")).headers.get("set-cookie")).toBeNull();
  const {POST}=await import("./route");
  expect((await POST(request({...validPayload,referral_code:"FAKE12"},"innoprog_invite=A7KM29"))).ok).toBe(true);
  expect(JSON.parse(String(fetcher.mock.calls.at(-1)?.[1]?.body)).referral_code).toBe("A7KM29");
});

it.each(["<html>Unavailable</html>", '{"ok":false}', '{}'])(
  "does not confirm a lead when the bot returns HTTP 200 without acceptance (%s)",
  async (body) => {
    process.env.SMARTCAPTCHA_SERVER_KEY = "server-secret";
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ status: "ok" }))
      .mockResolvedValueOnce(new Response(body));
    const { POST } = await import("./route");

    const response = await POST(request(validPayload));

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ ok: false, error: "bot_request_failed" });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  },
);
