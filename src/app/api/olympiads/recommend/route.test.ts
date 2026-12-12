// @vitest-environment node
import { createHash, createHmac } from "node:crypto";
import { it, expect, vi, afterEach } from "vitest";
import { candidatesFor, classify, moscow } from "../../../olympiads/catalog";
import { POST } from "./route";
const secret = "test-olympiad-".repeat(4);
const request = (text: string, origin = "https://innoprog.ru") =>
  new Request("https://innoprog.ru/api/olympiads/recommend", {
    method: "POST",
    headers: { "Content-Type": "application/json", origin },
    body: JSON.stringify({ text }),
  });
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it("blocks excessive, private or cross-site submissions and works without credentials", async () => {
  const send = vi.fn();
  vi.stubGlobal("fetch", send);
  vi.stubEnv("OLYMPIAD_GATEWAY_SECRET", "");
  expect((await POST(request("8 класс"))).status).toBe(503);
  vi.stubEnv("OLYMPIAD_GATEWAY_SECRET", secret);
  for (const text of [" ", "user@example.com", "8 (999) 1234567", "a".repeat(401)])
    expect((await POST(request(text))).status).toBe(400);
  expect((await POST(request("x".repeat(5000)))).status).toBe(413);
  expect((await POST(request("тест", "https://example.com"))).status).toBe(403);
  expect(send).not.toHaveBeenCalled();
});
it("signs a single message and allows only the profile through", async () => {
  vi.stubEnv("OLYMPIAD_GATEWAY_SECRET", secret);
  const candidates = candidatesFor(classify("8 класс"), moscow());
  const profile = {
    bands: candidates.map(() => 2),
    grade: 8,
    experience: "basic",
    goal: "contest",
    record: "first",
    topic: "coding",
  };
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ ...profile, link: "do not expose" }))
    .mockResolvedValueOnce(Response.json({ ...profile, grade: 12 }))
    .mockRejectedValueOnce(new Error("timeout"));
  vi.stubGlobal("fetch", send);
  expect(await (await POST(request("8 класс"))).json()).toEqual({
    ...profile,
    bands: Object.fromEntries(candidates.map((i) => [i.slug, 2])),
  });
  const [url, { headers, body }] = send.mock.calls[0];
  expect(url).toBe("https://gateway.innoprog.ru/v1/olympiad-profile");
  const data = [
    "POST",
    "/v1/olympiad-profile",
    headers["X-Gateway-Timestamp"],
    headers["X-Gateway-Nonce"],
    createHash("sha256").update(body).digest("hex"),
  ].join("\n");
  expect(headers["X-Gateway-Signature"]).toBe(createHmac("sha256", secret).update(data).digest("hex"));
  for (let n = 0; n < 2; n++) expect((await POST(request("8 класс"))).status).toBe(503);
});

it("keeps a single client from exhausting the shared model budget", async () => {
  vi.stubEnv("OLYMPIAD_GATEWAY_SECRET", secret);
  const send = vi.fn().mockRejectedValue(new Error("offline"));
  vi.stubGlobal("fetch", send);
  const submit = (address: string) => {
    const req = request("8 класс");
    req.headers.set("x-real-ip", address);
    return POST(req);
  };
  for (let i = 0; i < 6; i++) expect((await submit("192.0.2.1")).status).toBe(503);
  expect((await submit("192.0.2.1")).status).toBe(429);
  expect((await submit("192.0.2.2")).status).toBe(503);
  expect(send).toHaveBeenCalledTimes(7);
});

it("keeps an explicit open-entry constraint when the model chooses practice", async () => {
  vi.stubEnv("OLYMPIAD_GATEWAY_SECRET", secret);
  const text = "9 класс, хочу попробовать машинное обучение, ищу открытый сейчас отбор";
  const candidates = candidatesFor(classify(text), moscow());
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
    grade: 9, bands: candidates.map(() => 3), goal: "practice",
    experience: "basic", record: "participant", topic: "coding",
  })));
  const response = await POST(request(text));
  expect(response.status).toBe(200);
  expect((await response.json()).goal).toBe("contest");
});
