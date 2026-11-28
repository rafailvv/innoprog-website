import { readFile, writeFile } from "node:fs/promises";

const page = new URL("../.next/server/app/data-science-course.html", import.meta.url);
const html = await readFile(page, "utf8");
const scriptType = "application/x-innoprog-next";
let deferredScripts = 0;

// The prebuilt page can paint and offer its native application link before
// React starts. Keep Next's Flight data, inline scripts and legacy polyfill.
const transformed = html.replace(
  /<script\b([^>]*?)\bsrc="(\/_next\/static\/chunks\/[^"]+)"([^>]*)><\/script>/g,
  (tag, before, source, after) => {
    if (!/\sasync(?:=""|(?=\s|$))/.test(before + after)) return tag;
    deferredScripts += 1;
    return `<script${before}data-next-src="${source}"${after} type="${scriptType}"></script>`;
  },
).replace(
  /<link\b(?=[^>]*\brel="preload")(?=[^>]*\bas="script")(?=[^>]*\bhref="\/_next\/static\/chunks\/)[^>]*>/g,
  "",
);

if (!deferredScripts || !transformed.includes("</head>") || !transformed.includes("data-course-first-paint")) {
  throw new Error("Data Science prerender no longer matches its hydration scheduler.");
}

const schedule = `(() => {
  const events = ["pointerdown", "keydown"];
  const pending = 'script[type="${scriptType}"][data-next-src]';
  let started = false;
  let timeout;

  const loadScripts = () => {
    for (const placeholder of document.querySelectorAll(pending)) {
      const script = document.createElement("script");
      for (const {name, value} of placeholder.attributes) {
        if (name !== "type" && name !== "data-next-src") script.setAttribute(name, value);
      }
      script.src = placeholder.dataset.nextSrc;
      placeholder.replaceWith(script);
    }
  };

  const start = () => {
    if (started) return;
    started = true;
    clearTimeout(timeout);
    for (const event of events) window.removeEventListener(event, start, true);
    loadScripts();
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", loadScripts, {once: true});
    }
  };

  if (!matchMedia("(width < 768px)").matches) {
    start();
    return;
  }
  for (const event of events) window.addEventListener(event, start, {capture: true, once: true});
  timeout = setTimeout(start, 1800);
  document.addEventListener("DOMContentLoaded", () => {
    if (started) return;
    const afterPaint = () => requestAnimationFrame(() => requestAnimationFrame(start));
    const hero = document.querySelector("[data-course-first-paint]");
    if (typeof hero?.decode === "function") hero.decode().then(afterPaint, afterPaint);
    else afterPaint();
  }, {once: true});
})();`;

await writeFile(page, transformed.replace("</head>", `<script>${schedule}</script></head>`));
