import { createHash, createHmac, randomUUID } from "node:crypto";
import { difficulty } from "../../../olympiads/difficulty";
import {
  area,
  candidatesFor,
  directions,
  classify,
  wantsOpenEntry,
  experience,
  goals,
  moscow,
  records,
  topics,
  type Profile,
} from "../../../olympiads/catalog";

const path = "/v1/olympiad-profile";
const unavailable = () => Response.json({ local: true }, { status: 503 });
let windowStart = 0;
const attempts = new Map<string, number>();
let remaining = 0;

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  // Next normalizes the loopback address in request.url to localhost.
  const localHost = request.headers.get("host") || "";
  const preview = /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(localHost) && origin === "http://" + localHost;
  if (!preview && origin !== "https://innoprog.ru") {
    return new Response(null, { status: 403 });
  }
  const secret = process.env.OLYMPIAD_GATEWAY_SECRET?.trim();
  if (!secret || secret.length < 32) return unavailable();
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json" || !request.body)
    return new Response(null, { status: 400 });
  const reader = request.body.getReader();
  let raw = "";
  const decoder = new TextDecoder();
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 4096) {
        void reader.cancel();
        return new Response(null, { status: 413 });
      }
      raw += decoder.decode(value, { stream: true });
    }
    let input;
    try {
      input = JSON.parse(raw + decoder.decode());
    } catch {
      return new Response(null, { status: 400 });
    }
    const text = typeof input?.text === "string" && input.text.trim();
    if (!text || text.length > 400 || /@|https?:|(?:\d[ ()+-]*){7}/i.test(text))
      return new Response(null, { status: 400 });
    // Per-worker cap on upstream calls. Local recommendations have no quota.
    const ms = Date.now();
    if (ms - windowStart >= 60000) {
      windowStart = ms;
      remaining = 20;
      attempts.clear();
    }
    // Edge overwrites X-Real-IP. This map never outlives the minute or exceeds the shared budget.
    const client = request.headers.get("x-real-ip") || "local";
    const used = attempts.get(client) || 0;
    if (remaining <= 0 || used >= 6) return new Response(null, { status: 429 });
    attempts.set(client, used + 1);
    remaining--;
    const local = classify(text);
    const grade =
      local.grade ||
      (Number.isInteger(input.grade) && input.grade > 0 && input.grade <= 11 ? input.grade : 0);
    const candidates = candidatesFor({ ...local, grade }, moscow(ms));
    if (!candidates.length) return unavailable();
    const contests = candidates.map((i) =>
      [i.name, i.grades.join("–"), difficulty(i, grade).title, directions[area(i)]].join(", "),
    );
    const body = JSON.stringify({ text: grade ? grade + " класс. " + text.slice(0, 387) : text, contests });
    const stamp = String(Math.floor(ms / 1000));
    const nonce = randomUUID();
    const canonical = ["POST", path, stamp, nonce, createHash("sha256").update(body).digest("hex")].join(
      "\n",
    );
    const result = await fetch("https://gateway.innoprog.ru" + path, {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(12000),
      body,
      headers: {
        "Content-Type": "application/json",
        "X-Gateway-Key-Id": "olympiads",
        "X-Gateway-Timestamp": stamp,
        "X-Gateway-Nonce": nonce,
        "X-Gateway-Signature": createHmac("sha256", secret).update(canonical).digest("hex"),
      },
    });
    if (!result.ok) return unavailable();
    const p: Omit<Profile, "bands"> & { bands: number[] } = await result.json();
    const valid = (table: object, key: unknown) =>
      typeof key === "string" && (key === "unknown" || Object.hasOwn(table, key));
    if (
      !Number.isInteger(p.grade) ||
      p.grade < 0 ||
      p.grade > 11 ||
      (grade && grade !== p.grade) ||
      !Array.isArray(p.bands) ||
      p.bands.length !== candidates.length ||
      p.bands.some((b) => !Number.isInteger(b) || b < 0 || b > 5) ||
      !valid(records, p.record) ||
      !valid(experience, p.experience) ||
      !valid(goals, p.goal) ||
      !valid(topics, p.topic)
    )
      return unavailable();
    return Response.json(
      {
        bands: Object.fromEntries(candidates.map((i, n) => [i.slug, p.bands[n]])),
        grade: p.grade,
        record: p.record,
        experience: p.experience,
        goal: local.goal === "contest" && wantsOpenEntry(text) ? "contest" : p.goal,
        topic: p.topic,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return unavailable();
  }
}
