import { readFile, writeFile } from "node:fs/promises";
import { scheduledCourseRoutes } from "./scheduled-course-routes.mjs";

const scriptType = "application/x-innoprog-next";

const schedule = `(() => {
  const events = ["pointerdown", "keydown"];
  const pending = 'script[type="${scriptType}"][data-next-src]';
  let started = false;
  let timeout;
  let paintObserver;

  const loadScripts = () => {
    // Webpack resolves lazy CSS by pathname, while Next's SSR links include the release ID.
    for (const sheet of document.querySelectorAll('link[rel="stylesheet"][href^="/_next/static/css/"]')) {
      const href = sheet.getAttribute("href");
      const pathname = href.split("?dpl=")[0];
      if (pathname !== href && pathname.endsWith(".css")) sheet.setAttribute("data-href", pathname);
    }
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
    paintObserver?.disconnect();
    for (const event of events) window.removeEventListener(event, start, true);
    loadScripts();
    if (window.__innoprogCoursePaintPending) {
      window.__innoprogCoursePaintPending = false;
      window.dispatchEvent(new Event("innoprog-course-painted"));
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", loadScripts, {once: true});
    }
  };

  if (!matchMedia("(width < 768px)").matches) {
    start();
    return;
  }
  for (const event of events) window.addEventListener(event, start, {capture: true, once: true});
  // Replay menu buttons, trial dialog triggers and the projects link after hydration.
  // Next can reset a projects fragment that was opened before its router was ready.
  const hydrationAttribute = "data-course-hydrated";
  const replayEarlyAction = event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const action = event.target instanceof Element && event.target.closest('button[type="button"], [role="button"][tabindex], [data-site-trial], a[href="#course-section-projects"]');
    const shell = action && action.closest("[data-paint-scheduled-shell]");
    if (!shell || shell.hasAttribute(hydrationAttribute)) return;
    event.preventDefault();
    event.stopPropagation();
    start();
    const observer = new MutationObserver(() => {
      if (!shell.hasAttribute(hydrationAttribute)) return;
      observer.disconnect();
      if (action.isConnected) action.click();
    });
    observer.observe(shell, {attributeFilter: [hydrationAttribute]});
  };
  window.addEventListener("click", replayEarlyAction, true);
  timeout = setTimeout(start, 1800);
  const firstContentPaint = new Promise(resolve => {
    if (!window.PerformanceObserver?.supportedEntryTypes?.includes("paint") ||
        performance.getEntriesByName("first-contentful-paint").length) {
      resolve();
      return;
    }
    paintObserver = new PerformanceObserver(list => {
      if (!list.getEntriesByName("first-contentful-paint").length) return;
      paintObserver.disconnect();
      resolve();
    });
    paintObserver.observe({type: "paint", buffered: true});
  });
  document.addEventListener("DOMContentLoaded", () => {
    if (started) return;
    const hero = document.querySelector("picture[data-course-first-paint] img, img[data-course-first-paint]");
    const imageReady = typeof hero?.decode === "function" ? hero.decode().catch(() => {}) : undefined;
    Promise.all([firstContentPaint, imageReady]).then(() =>
      requestAnimationFrame(() => requestAnimationFrame(start)));
  }, {once: true});
})();`;

function schedulePage(html, route) {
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

  const viewport = /<meta name="viewport"[^>]*>/;
  const heroPreload = transformed.match(/<link rel="preload" as="image"(?=[^>]*(?:data-first-paint-preload=""|type="image\/avif"))[^>]*>/)?.[0];
  if (!deferredScripts || !viewport.test(transformed) || !heroPreload || !transformed.includes("</head>") || !transformed.includes("data-course-first-paint")) {
    throw new Error(`${route}: prerender no longer matches its hydration scheduler.`);
  }

  // Keep the page's link for hydration. The browser coalesces the identical preload.
  return transformed.replace(viewport, tag =>
    `${tag}${heroPreload}<script>window.__innoprogCoursePaintPending = matchMedia("(width < 768px)").matches;</script>`,
  ).replace("</head>", `<script>${schedule}</script></head>`);
}

for (const route of scheduledCourseRoutes) {
  const file = `${route || "index"}.html`;
  const prerender = new URL(`../.next/server/app/${file}`, import.meta.url);
  const standalone = new URL(`../.next/standalone/.next/server/app/${file}`, import.meta.url);
  const pages = [prerender, standalone];
  const [html, standaloneHtml] = await Promise.all(pages.map(page => readFile(page, "utf8")));
  if (html !== standaloneHtml) {
    throw new Error(`${route}: standalone prerender differs from the Next build.`);
  }
  const scheduledHtml = schedulePage(html, route);
  await Promise.all(pages.map(page => writeFile(page, scheduledHtml)));
}
