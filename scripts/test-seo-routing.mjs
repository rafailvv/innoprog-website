import { scheduledCourseRoutes } from "./scheduled-course-routes.mjs";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { readFile } from "node:fs/promises";
import { request as httpRequest } from "node:http";
import { request as httpsRequest } from "node:https";
import { setTimeout as delay } from "node:timers/promises";
import { JSDOM } from "jsdom";

const origin = "https://innoprog.ru";
const approvedCourseWorkloads = {
  "/python-course": [10, 800],
  "/data-science-course": [12, 960],
  "/frontend-developer-course": [9, 720],
  "/data-analyst-course": [8, 640],
  "/cpp-developer-course": [9, 720],
  "/mobile-developer-course": [10, 800],
  "/unreal-engine-course": [10, 800],
  "/java-developer-course": [10, 800],
  "/ml-engineer-course": [11, 880],
};

const argument = process.argv.find((value) => value.startsWith("--base-url="));
let baseUrl = argument?.slice("--base-url=".length).replace(/\/$/, "");
let server;
let closed;
let output = "";

const request = (route, options = {}) => fetch(`${baseUrl}${route}`, {
  redirect: "manual", signal: AbortSignal.timeout(15_000), ...options,
});
const normalizeText = (text) => text.replace(/\s+/g, " ").trim();

// Node fetch may replace a supplied Host header with the URL host. Exercise
// host-based redirects with the HTTP client that actually sends that header.
function requestWithHost(route, host) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${baseUrl}${route}`);
    const send = url.protocol === "https:" ? httpsRequest : httpRequest;
    const req = send(url, { headers: { host }, timeout: 15_000 }, (response) => {
      response.resume();
      response.on("end", () => resolve({ status: response.statusCode, location: response.headers.location }));
      response.on("error", reject);
    });
    req.on("timeout", () => req.destroy(new Error("Host redirect request timed out")));
    req.on("error", reject);
    req.end();
  });
}

async function checkPageGraph(url, nodes, sitemapPaths) {
  const route = new URL(url).pathname;
  const byType = type => nodes.find(node => node["@type"] === type);
  const pages = nodes.filter(node => ["WebPage", "ContactPage", "AboutPage", "CollectionPage"].includes(node["@type"]));
  assert.equal(pages.length, 1, `${route}: one primary page`);
  const [page] = pages;
  const organization = byType("EducationalOrganization");
  const site = byType("WebSite");
  assert.equal(organization.address.postalCode, "420500", route);
  assert.equal(organization["@id"], origin + "/#organization", route);
  assert.equal(site["@id"], origin + "/#website", route);
  assert.equal(site.publisher["@id"], organization["@id"], route);
  assert.equal(page["@id"], url + "#webpage", route);
  assert.equal(page.url, url, route);
  assert.ok(page.name && page.description && page.inLanguage === "ru-RU", route);
  assert.equal(page.isPartOf["@id"], site["@id"], route);
  assert.equal(page.publisher["@id"], organization["@id"], route);
  if (page.mainEntity) {
    assert.ok(nodes.some(node => node["@id"] === page.mainEntity["@id"]), `${route}: unresolved mainEntity`);
  }
  for (const article of nodes.filter(node => ["BlogPosting", "Article"].includes(node["@type"]))) {
    assert.equal(article.mainEntityOfPage["@id"], page["@id"], route);
    assert.equal(page.mainEntity["@id"], article["@id"], route);
  }
  const faq = byType("FAQPage");
  if (faq) assert.equal(faq.isPartOf["@id"], page["@id"], route);
  const crumbs = nodes.filter(node => node["@type"] === "BreadcrumbList");
  assert.equal(crumbs.length, route === "/" ? 0 : 1, route);
  if (route === "/") assert.equal(page.breadcrumb, undefined);
  else {
    assert.equal(page.breadcrumb["@id"], url + "#breadcrumb", route);
    assert.equal(crumbs[0]["@id"], page.breadcrumb["@id"], route);
    const trail = crumbs[0].itemListElement;
    assert.ok(trail.length >= 2 && trail.at(-1).item === url, route);
    trail.forEach(({ position, item, name }, index) => {
      assert.equal(position, index + 1, route);
      assert.ok(name && new URL(item).origin === origin && sitemapPaths.has(new URL(item).pathname), item);
    });
  }
  if (byType("Course") || byType("Article") || byType("BlogPosting") || route === "/") {
    assert.ok(page.primaryImageOfPage, `${route}: missing primary image`);
  }
  if (page.primaryImageOfPage) {
    const image = new URL(page.primaryImageOfPage.url);
    assert.equal(image.origin, origin, route);
    const result = await request(image.pathname, { method: "HEAD" });
    assert.equal(result.status, 200, image.href);
    assert.match(result.headers.get("content-type") || "", /^image\//, image.href);
  }
  if (route.startsWith("/tariffs/")) {
    const catalog = byType("OfferCatalog");
    assert.equal(page.mainEntity["@id"], catalog["@id"], route);
    const offers = catalog.itemListElement.map(entry => entry.item);
    assert.equal(offers.length, 2, route);
    assert.equal(new Set(offers.map(offer => offer["@id"])).size, 2, route);
    for (const offer of offers) {
      assert.equal(offer.itemOffered["@id"], origin + route.slice("/tariffs".length) + "#course", route);
      assert.equal(offer.seller["@id"], organization["@id"], route);
      assert.equal(offer.url, url + "?payment=monthly", route);
      assert.equal(offer.priceCurrency, "RUB", route);
      assert.equal(offer.priceSpecification.unitText, "месяц", route);
      assert.equal(offer.priceSpecification.price, offer.price, route);
    }
  }
}

function readDocument(html) {
  const window = new JSDOM(html).window;
  const document = window.document;
  const structuredData = [...document.querySelectorAll('script[type="application/ld+json"]')]
    .map((script) => JSON.parse(script.textContent));
  for (const step of document.querySelectorAll("#training article a")) {
    assert.equal(step.querySelector("noscript img")?.getAttribute("src"), step.getAttribute("href"));
  }
  for (const script of document.querySelectorAll("script, style, noscript")) script.remove();
  return { window, document, structuredData, bodyText: normalizeText(document.body.textContent) };
}

try {
  if (!baseUrl) {
    for (const route of scheduledCourseRoutes) {
      const file = `${route || "index"}.html`;
      const prerender = `.next/server/app/${file}`;
      const standalone = `.next/standalone/.next/server/app/${file}`;
      assert.equal(await readFile(standalone, "utf8"), await readFile(prerender, "utf8"),
        `${route}: checked and shipped prerenders must match`);
    }
    const socket = createServer();
    socket.listen(0, "127.0.0.1");
    await once(socket, "listening");
    const { port } = socket.address();
    await new Promise((resolve) => socket.close(resolve));
    baseUrl = `http://127.0.0.1:${port}`;
    server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], {
      env: { ...process.env, NODE_ENV: "production" }, stdio: ["ignore", "pipe", "pipe"],
    });
    closed = once(server, "close");
    for (const stream of [server.stdout, server.stderr]) {
      stream.on("data", (chunk) => { output += chunk.toString(); });
    }
    let ready = false;
    for (let attempt = 0; attempt < 100; attempt++) {
      assert.equal(server.exitCode, null, "Production server exited before becoming ready");
      try {
        const response = await request("/healthz");
        await response.text();
        ready = response.ok;
      } catch { /* The production listener is still starting. */ }
      if (ready) break;
      await delay(100);
    }
    assert.ok(ready, "Production server did not become ready");
  }

  // Versioned portraits can skip revalidation. Other public images must
  // validate freshness and HTML, service routes and missing paths stay no-store.
  for (const [route, mime] of [
    ["/children/school/hero-mobile.webp", "image/webp"],
    ["/children/school/hero-school-v2-720.webp", "image/webp"],
    ["/children/school/hero-school-v2-960.webp", "image/webp"],
    ["/children/school/hero-school-v3-720.avif", "image/avif"],
    ["/children/school/hero-school-v3-960.avif", "image/avif"],
    ["/children/school/hero-school-v3-720.webp", "image/webp"],
    ["/children/school/hero-school-v3-960.webp", "image/webp"],
    ["/children/school/hero-school-v4-720.avif", "image/avif"],
    ["/children/school/hero-school-v4-960.avif", "image/avif"],
    ["/children/school/hero-school-v4-720.webp", "image/webp"],
    ["/children/school/hero-school-v4-960.webp", "image/webp"],
    ["/children/school/hero-school-v5-640.avif", "image/avif"],
    ["/children/school/hero-school-v6-720.avif", "image/avif"],
    ["/children/school/hero-school-v5-832.avif", "image/avif"],
    ["/children/school/hero-school-v5-960.avif", "image/avif"],
    ["/children/school/hero-school-v5-1080.avif", "image/avif"],
    ["/children/school/hero-school-v5-1440.avif", "image/avif"],
    ["/children/school/hero-school-v5-720.webp", "image/webp"],
    ["/children/school/hero-school-v5-960.webp", "image/webp"],
    ["/children/school/python-hero-laptop-v2-824.avif", "image/avif"],
    ["/children/school/rafael-portrait-v1-480.webp", "image/webp"],
    ["/children/school/review-1-gallery-1-v1-672.avif", "image/avif"],
    ["/children/school/python-projects/quiz.webp", "image/webp"],
    ["/children/school/python-projects/quiz-v2-640.avif", "image/avif"],
    ["/children/school/course-practice/game-development/level-v2-1200.avif", "image/avif"],
    ["/children/school/review-1-gallery-1.jpg", "image/jpeg"],
    ["/children/school/laptop.svg", "image/svg+xml"],
    ["/skill-icons/python.svg", "image/svg+xml"],
  ]) {
    const asset = await request(route);
    assert.equal(asset.status, 200, route);
    assert.ok((asset.headers.get("content-type") || "").startsWith(mime), route);
    const expectedCache = /-v\d+-\d+\.(?:avif|webp)$/.test(route)
      ? "public, max-age=31536000, immutable"
      : "public, max-age=0, must-revalidate";
    assert.equal(asset.headers.get("cache-control"), expectedCache, route);
    const etag = asset.headers.get("etag");
    assert.ok(etag, `${route}: validator required`);
    await asset.arrayBuffer();
    // Undici otherwise adds Cache-Control: no-cache for conditional fetches,
    // which deliberately forces a full response instead of HTTP revalidation.
    const unchanged = await request(route, { cache: "no-cache", headers: { "if-none-match": etag } });
    assert.equal(unchanged.status, 304, `${route}: reuse cached body`);
    assert.equal((await unchanged.arrayBuffer()).byteLength, 0, route);
  }
  for (const route of ["/children", "/children/courses/python", "/python-course", "/healthz"]) {
    const response = await request(route);
    assert.match(response.headers.get("cache-control") || "", /no-store/, route);
    await response.text();
  }

  const childrenResponse = await request("/children");
  const childrenDocument = new JSDOM(await childrenResponse.text()).window.document;
  for (const media of ["(max-width: 767px)", "(min-width: 768px)"]) {
    const preload = childrenDocument.querySelector(`link[rel="preload"][as="image"][type="image/avif"][media="${media}"]`);
    assert.ok(preload, `/children: portrait preload for ${media}`);
    const source = [...childrenDocument.querySelectorAll('picture source[type="image/avif"]')]
      .find((source) => source.getAttribute("srcset") === preload.getAttribute("imagesrcset"));
    assert.ok(source, `/children: portrait preload and picture use the same candidates for ${media}`);
    assert.equal(preload.getAttribute("imagesizes"), source.getAttribute("sizes"));
    assert.equal(preload.getAttribute("fetchpriority"), "high");
    assert.ok(preload.compareDocumentPosition(childrenDocument.querySelector("h1")) & 4);
  }

  for (const route of ["/children/school/nonexistent.webp", "/children/school/hero-school-v0-128.avif", "/skill-icons/nonexistent.svg"]) {
    const response = await request(route);
    assert.equal(response.status, 404, route);
    assert.match(response.headers.get("cache-control") || "", /no-store/, route);
    await response.text();
  }

  const faviconResponse = await request("/favicon.ico");
  assert.equal(faviconResponse.status, 200, "Small browser icon must be served without redirect");
  assert.match(faviconResponse.headers.get("content-type") ?? "", /image\/(?:x-icon|vnd\.microsoft\.icon)/);
  assert.ok((await faviconResponse.arrayBuffer()).byteLength < 20_000, "Browser icon must remain below 20KB");
  for (const iconPath of ["/favicon.ico", "/app-icon-192.png"]) {
    const iconResponse = await request(iconPath);
    assert.equal(iconResponse.status, 200);
    assert.match(iconResponse.headers.get("cache-control") ?? "", /must-revalidate/);
    assert.doesNotMatch(iconResponse.headers.get("cache-control") ?? "", /no-store/);
  }

  const robotsResponse = await request("/robots.txt");
  assert.equal(robotsResponse.status, 200);
  assert.match(robotsResponse.headers.get("content-type") || "", /^text\/plain/);
  assert.match(robotsResponse.headers.get("cache-control") || "", /max-age=300/);
  const robots = await robotsResponse.text();
  assert.equal(robotsResponse.headers.get("content-length"), String(Buffer.byteLength(robots)));
  assert.ok(robots.split(/\r?\n/).includes("Sitemap: " + origin + "/sitemap.xml"));
  const sitemapResponse = await request("/sitemap.xml");
  assert.equal(sitemapResponse.status, 200);
  const sitemap = await sitemapResponse.text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.equal(new Set(urls).size, urls.length, "Duplicate sitemap URLs");
  assert.ok(urls.every((url) => !/^\/sveden(?:\/|$)/.test(new URL(url).pathname)),
    "Disclosure pages marked noindex must stay outside the sitemap");
  for (const story of ["kirill", "anastasia", "mikhail"]) {
    assert.ok(urls.includes(`${origin}/reviews/${story}`), `Story missing from sitemap: ${story}`);
  }
  const freeCourseTitles = {
    "python-start": "Бесплатный курс Python с нуля",
    "sql-start": "Бесплатный курс SQL для начинающих",
    "analytics-start": "Бесплатный вводный курс по аналитике данных",
    "data-science-start": "Бесплатный курс по машинному обучению с нуля",
  };
  for (const slug of Object.keys(freeCourseTitles)) {
    assert.ok(urls.includes(`${origin}/free-courses/${slug}`), `Missing free course: ${slug}`);
  }
  const headings = new Set();
  const titles = new Set();
  const descriptions = new Set();
  const olympiads = JSON.parse(await readFile("src/app/olympiads/data.json", "utf8"));
  for (const { slug } of olympiads) {
    assert.ok(urls.includes(origin + "/olympiads/" + slug), slug);
  }
  assert.ok(urls.includes(origin + "/olympiads"));
  const sitemapPaths = new Set(urls.map(url => new URL(url).pathname));
  for (const [, path] of robots.matchAll(/^Disallow:\s*(\/\S*)/gim)) {
    assert.ok(![...sitemapPaths].some(route => route.startsWith(path)), `Sitemap route blocked by robots.txt: ${path}`);
  }
  const pageLinks = new Map();
  const pageIds = new Map();
  for (const route of Object.keys(approvedCourseWorkloads)) {
    assert.ok(urls.includes(`${origin}/tariffs${route}`), `Missing tariff page for ${route}`);
  }
  const retiredPath = "/children/courses/python-start";
  assert.ok(!sitemapPaths.has(retiredPath));
  assert.equal(urls.filter(url => url.startsWith(origin + "/free-courses/")).length, Object.keys(freeCourseTitles).length);
  const oldLanding = await request(retiredPath + "?utm_source=school");
  assert.equal(oldLanding.status, 308);
  assert.equal(new URL(oldLanding.headers.get("location"), origin).href, origin + "/free-courses/python-start?utm_source=school");
  for (const suffix of ["?view=dates&year=2025", "?direction=robotics", "?view=saved"]) {
    const response = await request("/olympiads" + suffix);
    assert.equal(response.status, 200);
    const { window, document } = readDocument(await response.text());
    assert.equal(document.head.querySelector('link[rel="canonical"]')?.href, origin + "/olympiads");
    window.close();
  }
  const entities = new Set();
  const references = new Map();
  for (const url of urls) {
    assert.equal(new URL(url).origin, origin);
    const route = new URL(url).pathname;
    const isAdultCourse = Object.hasOwn(approvedCourseWorkloads, route);
    const response = await request(route);
    const html = await response.text();
    assert.equal(response.status, 200, `${route}: sitemap must contain final, successful pages`);
    const blockedRobotsDirectives = /noindex|noarchive|nocache|nosnippet|ai-grounding\s*:\s*disallow/i;
    assert.doesNotMatch(response.headers.get("x-robots-tag") || "", blockedRobotsDirectives, route);
    const { window, document, structuredData, bodyText } = readDocument(html);
    try {
      const canonical = document.querySelectorAll('link[rel="canonical"]');
      assert.equal(canonical.length, 1, `${route}: exactly one canonical`);
      assert.equal(canonical[0].href, url, `${route}: self canonical`);
      assert.ok(document.head.contains(canonical[0]), route);
      assert.equal(new URL(document.head.querySelector('meta[property="og:url"]')?.content).href, url, route);
      assert.ok(!document.querySelector(`a[href="${retiredPath}"]`), route);
      assert.ok(document.title.trim(), `${route}: missing title`);
      assert.ok(!titles.has(document.title), `${route}: duplicate title`);
      titles.add(document.title);
      const description = document.querySelector('meta[name="description"]')?.content;
      assert.ok(description, `${route}: missing description`);
      assert.ok(!descriptions.has(description.trim()), `${route}: duplicate description`);
      descriptions.add(description.trim());
      pageIds.set(route, new Set([...document.querySelectorAll("[id]")].map(node => node.id)));
      pageLinks.set(route, [...document.querySelectorAll("a[href]")]
        .map(a => new URL(a.getAttribute("href"), url))
        .filter(link => link.origin === origin && sitemapPaths.has(link.pathname)));
      if (route.startsWith("/tariffs/")) {
        for (const label of ["Junior", "Middle", "₽"]) {
          assert.ok(bodyText.includes(label), `${route}: missing tariff details from initial HTML`);
        }
      }
      for (const meta of document.querySelectorAll('meta[name="robots"], meta[name="bingbot"]')) {
        assert.doesNotMatch(meta.content, blockedRobotsDirectives, route);
      }
      assert.doesNotMatch(document.querySelector('meta[name="googlebot"]')?.content || "", /noindex/i, route);
      assert.equal(document.querySelectorAll("img:not([alt])").length, 0, `${route}: images must have an alt attribute`);
      assert.equal(document.querySelectorAll("h1").length, 1, `${route}: exactly one heading`);
      if (scheduledCourseRoutes.includes(route.slice(1))) {
        if (route === "/" || isAdultCourse) {
          const scripts = [...document.head.querySelectorAll('link[rel="preload"][as="script"]')];
          assert.ok(scripts.length > 1 && scripts.every(link => link.media === "(min-width: 768px)"),
            `${route}: desktop modules must not compete with the mobile hero`);
          const runtime = html.match(/data-next-src="([^"]+\/webpack-[^"]+)"/)?.[1];
          assert.ok(scripts.some(link => link.getAttribute("href") === runtime),
            `${route}: the desktop runtime preload must use the exact release URL`);
          assert.match(html, /<noscript><link rel="stylesheet" href="\/_next\/static\/css\//, `${route}: missing CSS fallback`);
        }
        const stylesheets = [...document.querySelectorAll('link[rel="stylesheet"]')]
          .map((link) => new URL(link.getAttribute("href"), url).pathname);
        assert.equal(new Set(stylesheets).size, stylesheets.length, `${route}: duplicate initial stylesheets`);
        const hero = document.querySelector('main picture[data-course-first-paint] img, main img[data-course-first-paint]');
        const heroSource = hero?.closest("picture")?.querySelector('source[type="image/avif"]') ?? hero;
        const preload = document.head.querySelector('link[rel="preload"][as="image"][media="(width < 768px)"], link[rel="preload"][as="image"][media="(max-width: 767px)"], link[rel="preload"][as="image"][data-first-paint-preload]:not([media])');
        assert.ok(hero?.getAttribute("fetchpriority") === "high" && hero.closest("[data-paint-scheduled-shell]"),
          `${route}: mobile hero and its shell must be present before hydration`);
        assert.ok(heroSource && preload, `${route}: mobile hero must be preloaded in the head`);
        const firstStylesheet = document.head.querySelector('link[rel="stylesheet"]');
        assert.ok(preload.compareDocumentPosition(firstStylesheet) & window.Node.DOCUMENT_POSITION_FOLLOWING,
          `${route}: mobile hero hint must precede stylesheets`);
        assert.equal(preload.getAttribute("imagesrcset") ?? preload.getAttribute("href"), heroSource.getAttribute("srcset"), route);
        assert.equal(preload.getAttribute("imagesizes"), heroSource.getAttribute("sizes"), route);
        assert.match(html, /<script[^>]*data-next-src="\/_next\/static\/chunks\//,
          `${route}: Next bootstrap is scheduled behind the first paint`);
        assert.doesNotMatch(html, /<script[^>]*\ssrc="\/_next\/static\/chunks\/[^"]+"[^>]*\sasync/,
          `${route}: initial HTML must not start hydration chunks`);
      }
      const ids = [...document.querySelectorAll("[id]")].map(node => node.id);
      assert.equal(new Set(ids).size, ids.length, `${route}: duplicate DOM IDs`);
      for (const id of ids) assert.doesNotMatch(id, /[\t\n\f\r ]/, `${route}: whitespace in ID`);
      for (const control of document.querySelectorAll("[aria-controls], [aria-labelledby]")) {
        for (const attr of ["aria-controls", "aria-labelledby"]) {
          for (const id of (control.getAttribute(attr) || "").split(/\s+/).filter(Boolean)) {
            assert.ok(document.getElementById(id), `${route}: missing ${attr} target ${id}`);
          }
        }
      }
      if (route === "/" || isAdultCourse) {
        const keywords = document.querySelector('meta[name="keywords"]')?.content.split(",").map(x => x.trim().toLowerCase()) || [];
        assert.ok(keywords.length <= 12, `${route}: excessive keywords`);
        assert.equal(new Set(keywords).size, keywords.length, `${route}: duplicate keywords`);
      }
      if (!route.startsWith("/children") && !route.startsWith("/sveden/")) {
        const menuPaths = route.startsWith("/free-courses/")
          ? ["/free-courses", ...Object.keys(freeCourseTitles).map(slug => `/free-courses/${slug}`).filter(path => path !== route)]
          : ["/children", "/children/courses/python", "/children/courses/web-development", "/children/courses/oge-informatics", "/children/courses/ege-informatics", "/children/courses/olympiad-programming", "/children/courses/neural-networks", "/children/courses/game-development"];
        for (const path of menuPaths) {
          const scope = route.startsWith("/free-courses/") ? ".site-course-section-nav " : "";
          assert.ok(document.querySelector(`${scope}a[href="${path}"]`), `${route}: missing server navigation link ${path}`);
        }
        const menu = document.querySelector('nav[aria-label="Мобильное меню"]');
        if (route.startsWith("/olympiads")) {
          // The children's header mounts its menu in a Radix portal on demand.
          assert.ok(document.querySelector('[data-mobile-menu-toggle][aria-expanded="false"]'), route);
          assert.ok(document.querySelector('main a[href="/children/courses/olympiad-programming"]'), route);
          if (route === "/olympiads") {
            const list = structuredData.find(item => item["@type"] === "ItemList");
            assert.equal(list?.numberOfItems, olympiads.length);
            assert.deepEqual(list.itemListElement.map(i => i.url).sort(), olympiads.map(i => origin + "/olympiads/" + i.slug).sort());
            for (const group of urls.filter(u => u.startsWith(origin + "/olympiads/"))) {
              assert.ok(document.querySelector('main a[href="' + new URL(group).pathname + '"]'), group);
            }
            for (const { slug } of olympiads) {
              assert.ok(document.querySelector('main a[href="/olympiads/' + slug + '"]'), slug);
            }
          } else if (!olympiads.some(i => route === "/olympiads/" + i.slug)) {
            const list = structuredData.find(item => item["@type"] === "ItemList");
            assert.ok(list?.numberOfItems > 0, route);
            assert.equal(list.numberOfItems, document.querySelectorAll("main article").length);
            for (const entry of list.itemListElement) {
              assert.ok(document.querySelector('main article a[href="' + new URL(entry.url).pathname + '"]'), entry.url);
            }
            assert.equal(structuredData.find(n => n["@type"] === "BreadcrumbList").itemListElement.at(-1).item, url);
            assert.equal(structuredData.find(n => n["@type"] === "FAQPage").url, url);
          } else {
            const item = olympiads.find(i => route === "/olympiads/" + i.slug);
            const crumbs = structuredData.find(node => node["@type"] === "BreadcrumbList");
            assert.deepEqual(crumbs.itemListElement.map(i => i.item), [origin + "/children", origin + "/olympiads", url]);
            assert.deepEqual(crumbs.itemListElement.map(i => i.name), ["Для детей", "Олимпиады по информатике", item.name]);
            assert.ok(description.includes(item.name) && /20\d{2}\/\d{2}/.test(description), route);
            if (!item.events.length) assert.ok(description.includes("Расписание пока не опубликовано"), route);
            assert.equal(document.querySelector('main nav [aria-current="page"]')?.textContent.trim(), item.name, route);
            assert.ok(document.querySelector('main nav a[href="/olympiads#catalog"]'), route);
            for (const section of ["dates", "level", "participation", "tasks", "sources"]) {
              assert.ok(document.getElementById(section)?.textContent.trim(), route);
            }
            assert.ok(bodyText.includes(item.name) && bodyText.includes(item.practice), route);
            const faq = structuredData.find(node => node["@type"] === "FAQPage");
            assert.equal(faq?.url, url);
            for (const q of faq.mainEntity) {
              assert.ok(bodyText.includes(q.name) && bodyText.includes(q.acceptedAnswer.text), route);
            }
          }
        } else {
          assert.ok(menu?.hidden, `${route}: menu initially hidden`);
        }
      }
      const heading = normalizeText(document.querySelector("h1").textContent);
      assert.ok(heading && !headings.has(heading), `${route}: empty or repeated H1: ${heading}`);
      headings.add(heading);
      assert.doesNotMatch(heading, /Выгодныеусловия|мы\?наша|История [^:]+:[^\s]/, `${route}: joined heading words`);
      assert.equal(structuredData.filter((item) => item["@type"] === "EducationalOrganization").length, 1, `${route}: school entity`);
      assert.equal(structuredData.filter((item) => item["@type"] === "WebSite").length, 1, `${route}: website entity`);
      await checkPageGraph(url, structuredData, sitemapPaths);
      if (route === "/blog" || route.startsWith("/blog/")) {
        const main = document.querySelector("main");
        assert.ok(main, `${route}: missing server-rendered main content`);
        if (route === "/blog") {
          const blog = structuredData.find((item) => item["@type"] === "Blog");
          const blogArticleUrls = urls.filter((url) => new URL(url).pathname.startsWith("/blog/"));
          assert.deepEqual(blog?.blogPost.map((post) => post.url).sort(), blogArticleUrls.sort(), "Blog must expose all sitemap articles");
          for (const post of blog.blogPost) {
            const postPath = new URL(post.url).pathname;
            assert.ok(document.querySelector(`main a[href="${postPath}"]`), `Missing visible article link: ${postPath}`);
          }
        } else {
          const article = structuredData.find((item) => item["@type"] === "BlogPosting");
          assert.ok(article, `${route}: missing BlogPosting`);
          assert.equal(article.headline, heading, `${route}: schema headline must match H1`);
          assert.equal(article.url, url, `${route}: schema URL must be canonical`);
          assert.equal(article.mainEntityOfPage["@id"], `${url}#webpage`);
          const published = main.querySelector("article time");
          assert.equal(article.datePublished, published?.getAttribute("datetime"), `${route}: date must match visible publication`);
          assert.ok(main.textContent.includes(article.author.name), `${route}: author must be visible`);
          const practical = ["/blog/chto-takoe-vaibkoding", "/blog/python-razrabotchik-s-nulya", "/blog/data-science-s-nulya", "/blog/produktovaya-analitika-metriki-ab-testy"].includes(route);
          assert.ok(main.querySelector("article").textContent.trim().split(/\s+/).length > (practical ? 1000 : 500), `${route}: article body must be published as HTML`);
          if (practical) assert.ok(main.querySelector("pre code"), `${route}: expected practical code example`);
          const faq = structuredData.find((item) => item["@type"] === "FAQPage");
          const answers = [...main.querySelectorAll("#article-faq ~ details")];
          assert.equal(faq?.mainEntity.length ?? 0, answers.length);
          assert.equal(Boolean(faq), answers.length > 0, `${route}: FAQ markup must match visible answers`);
          answers.forEach((detail, i) => {
            assert.equal(detail.querySelector("summary").textContent, faq.mainEntity[i].name);
            assert.equal(detail.querySelector("p").textContent, faq.mainEntity[i].acceptedAnswer.text);
          });
          assert.ok(document.documentElement.getAttribute("prefix")?.includes("article: https://ogp.me/ns/article#"), route);
          assert.equal(article.dateModified, document.querySelector('meta[property="article:modified_time"]')?.content);
          assert.ok([...main.querySelectorAll("article header time")].some(time => time.dateTime === article.dateModified), `${route}: visible update must match BlogPosting`);
          if (main.querySelector("[data-practice]")) {
            assert.ok(main.querySelector('article header a[href="#practice"]'), `${route}: missing practice shortcut`);
            assert.ok(main.querySelector("#practice [data-practice]"), `${route}: broken practice target`);
          }
          for (const link of main.querySelectorAll('a[href^="#"]')) assert.ok(document.getElementById(link.getAttribute("href").slice(1)), `${route}: broken contents anchor`);
          const imagePath = new URL(article.image.url).pathname;
          const image = main.querySelector(`img[src="${imagePath}"]`);
          assert.ok(image?.getAttribute("alt"), `${route}: primary image needs descriptive alt`);
          assert.equal(document.querySelector('meta[property="og:type"]')?.content, "article");
          for (const assetPath of [imagePath, new URL(document.querySelector('meta[property="og:image"]').content).pathname]) {
            const asset = await request(assetPath);
            assert.equal(asset.status, 200, assetPath);
            assert.match(asset.headers.get("content-type") || "", /^image\/(webp|png)/);
            assert.doesNotMatch(asset.headers.get("x-robots-tag") || "", /noindex/);
            assert.equal(asset.headers.get("cache-control"), assetPath.startsWith("/og/") ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate");
            const bytes = Buffer.from(await asset.arrayBuffer());
            if (assetPath.endsWith(".webp")) {
              assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
              assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
            } else assert.equal(bytes.toString("hex", 0, 8), "89504e470d0a1a0a");
            assert.ok(bytes.length <= (assetPath === "/og/children-school-v1.png" ? 270 : 150) * 1024, `${assetPath}: image budget`);
          }
        }
      }
      const checkSchema = (node) => {
        if (!node || typeof node !== "object") return;
        const id = node["@id"];
        if (id?.startsWith(origin + "/")) {
          if (node["@type"]) entities.add(id);
          else references.set(id, route);
        }
        if (node["@type"] === "ListItem" && node.item) {
          assert.ok(!node.url, `${route}: ListItem must use either item or url`);
        }
        if (node["@type"] === "Course") {
          assert.ok(node.name && node.description, `${route}: incomplete course`);
        }
        if (node["@type"] === "ItemList") {
          assert.ok(!Object.hasOwn(node, "inLanguage") && !Object.hasOwn(node, "publisher"), `${route}: ItemList is not a CreativeWork`);
        }
        if (node["@type"] === "OfferCatalog") {
          assert.ok(!Object.hasOwn(node, "provider"), `${route}: seller belongs to the offers, not OfferCatalog`);
        }
        for (const child of Object.values(node)) checkSchema(child);
      };
      structuredData.forEach(checkSchema);
      if (route === "/free-courses") {
        for (const slug of Object.keys(freeCourseTitles)) {
          assert.ok(document.querySelector(`main a[href="/free-courses/${slug}"]`), slug);
        }
      }
      if (route.startsWith("/free-courses/")) {
        const slug = route.split("/").at(-1);
        assert.equal(document.querySelector("h1").textContent, freeCourseTitles[slug], route);
        for (const selector of [".site-main-header__cta", ".site-mobile-menu__cta"]) {
          const trial = document.querySelector(selector + "[data-site-trial]");
          assert.equal(trial?.textContent.trim(), "бесплатное занятие", route);
          assert.equal(trial.getAttribute("href"), "/application", route);
        }
        const hero = document.querySelector("main section");
        assert.deepEqual([...hero.querySelectorAll("span")].slice(0, 3).map(tag => tag.textContent), ["для новичков", "19 уроков", "онлайн"], route);
        for (const image of document.querySelectorAll("main img")) {
          assert.ok(image.width > 0 && image.height > 0, `${route}: reserve space for ${image.src}`);
          if (!hero.contains(image)) assert.equal(image.loading ?? image.getAttribute("loading"), "lazy", image.src);
        }
        assert.ok(document.querySelector('link[rel="preload"][as="image"][type="image/avif"][href="/free-courses/hero.avif"]'), route);
        for (const step of document.querySelectorAll("#training article a")) {
          assert.ok(step.querySelector("picture[data-deferred-media] img:not([src])"), route);
        }
        const help = document.querySelector("#training article:last-child");
        assert.match(help?.textContent, /ИИ-ассистент/, route);
        const screenshot = help.querySelector("a")?.href ?? help.querySelector("img")?.src;
        assert.ok(screenshot?.includes(`/free-courses/${slug}/assistant.`), route);
        const course = structuredData.find(item => item["@type"] === "Course");
        assert.equal(course?.url, url, route);
        assert.equal(course.isAccessibleForFree, true, route);
        assert.equal(course.offers.price, 0, route);
        const sections = [...document.querySelectorAll("#program .site-course-program-module")];
        assert.equal(sections.length, slug === "sql-start" ? 5 : 6, route);
        assert.equal(course.hasPart.length, sections.length, route);
        assert.ok(course.hasPart.every((part, i) => part["@type"] === "CreativeWork" && part.position === i + 1), route);
        assert.equal(course.hasPart.flatMap(section => section.teaches).length, 19, route);
        sections.forEach((section, index) => {
          assert.equal(section.querySelector("button")?.getAttribute("aria-expanded"), "false", route);
          for (const lesson of course.hasPart[index].teaches) assert.ok(section.textContent.includes(lesson), lesson);
        });
        assert.ok(document.querySelector('main > #faq:last-child'), route);
        assert.ok(document.querySelector('.site-course-section-nav > a[href="#faq"]:last-child'), route);
        const answers = [...document.querySelectorAll("#faq details.site-course-faq-item")];
        const faq = structuredData.find(item => item["@type"] === "FAQPage");
        assert.ok(answers.length === 5, route);
        assert.equal(faq.mainEntity.length, answers.length, route);
        answers.forEach((answer, index) => {
          assert.equal(answer.querySelector("summary").textContent, faq.mainEntity[index].name);
          assert.equal(answer.querySelector("p").textContent, faq.mainEntity[index].acceptedAnswer.text);
        });
        assert.ok(document.querySelector(`main a[href="https://app.innoprog.ru/try/${slug}?mode=reg"]`), route);
      }
      for (const image of document.querySelectorAll("img")) {
        assert.ok(image.hasAttribute("alt"), `${route}: image has no alt attribute`);
      }
      if (route === "/" || isAdultCourse) {
        assert.ok(document.querySelector('a[href="/tariffs"]'), `${route}: tariffs must be linked in server HTML`);
      }
      if (route.startsWith("/children/courses/")) {
        assert.ok(document.querySelector("#program"), route);
        assert.equal(document.querySelector("[data-practice]"), null, `${route}: minute quiz should be hidden`);
      } else if (isAdultCourse || route.startsWith("/free-courses/")) {
        const selector = isAdultCourse
          ? "#course-section-program:last-child"
          : "#program";
        const program = document.querySelector(selector);
        const next = (isAdultCourse ? program?.parentElement : program)?.nextElementSibling;
        const task = isAdultCourse ? next : next?.firstElementChild;
        assert.ok(route.startsWith("/free-courses/") ? task?.querySelector("fieldset") : task?.matches("[data-practice]"),
          `${route}: practice must immediately follow the course program`);
      }
      if (isAdultCourse) {
        assert.ok(document.querySelector('a[href="#course-section-reviews"] + a[href="#course-section-faq"]'), route);
        assert.ok(document.querySelector('#course-section-faq .site-course-faq-list'), route);
      }
      if (isAdultCourse || route.startsWith("/children/courses/")) {
        const course = structuredData.find((item) => item["@type"] === "Course");
        assert.equal(course?.url, url, route);
        assert.equal(course.provider.name, "ИННОПРОГ", route);
        assert.ok(course.hasCourseInstance?.courseMode === "online", route);
        assert.ok(!Object.hasOwn(course, "courseMode"), `${route}: courseMode belongs to CourseInstance`);
        assert.ok(!Object.hasOwn(course, "totalTime"), `${route}: totalTime is a HowTo property`);
        if (isAdultCourse) {
          const direction = ({ "/python-course": "python", "/data-science-course": "data-science", "/data-analyst-course": "data-science", "/frontend-developer-course": "frontend", "/cpp-developer-course": "cpp", "/java-developer-course": "java", "/unreal-engine-course": "unreal", "/mobile-developer-course": "mobile", "/ml-engineer-course": "ml" })[route];
          const cards = [...document.querySelectorAll('.site-course-reviews-carousel a.site-course-review-card--dynamic')];
          assert.equal(cards.length, 4, `${route}: four reviews must be rendered without JavaScript`);
          for (const card of cards) {
            assert.equal(new URL(card.getAttribute("href"), origin).searchParams.get("direction"), direction, `${route}: wrong review direction in initial HTML`);
            assert.ok(card.querySelector('.site-course-direction-review-card__body')?.textContent.length > 50, `${route}: missing review text`);
          }
          assert.ok(!course.review && !course.aggregateRating, `${route}: no untallied reviews in course schema`);
          assert.equal(course.offers.url, `${origin}/tariffs${route}?payment=monthly`);
          assert.ok(document.querySelector(".site-course-program-list > .site-course-program-module:first-child .site-course-program-toggle"), `${route}: program must start with the first module`);
          const [months, hours] = approvedCourseWorkloads[route];
          assert.equal(course.timeRequired, `P${months}M`, `${route}: approved duration`);
          assert.equal(course.hasCourseInstance.courseWorkload, `${hours} академических часов`, `${route}: approved academic workload`);
          assert.match(bodyText, new RegExp(`от ${hours}\\s*академических часов`), `${route}: visible minimum academic workload`);
          for (const person of course.hasCourseInstance.instructor || []) {
            assert.equal(person["@type"], "Person", `${route}: instructor must be a person`);
            assert.ok(bodyText.includes(normalizeText(person.name)), `${route}: instructor must be published on this page`);
            assert.ok(bodyText.includes(normalizeText(person.jobTitle)), `${route}: instructor role must be published`);
          }
          assert.ok(document.querySelectorAll('img[loading="lazy"]').length >= 18, `${route}: defer images in initial HTML`);
          assert.ok(document.querySelector('img[loading="eager"][fetchpriority="high"]'), `${route}: preserve hero image priority`);
        }
        const faq = structuredData.find((item) => item["@type"] === "FAQPage");
        assert.ok(faq?.mainEntity.length, `${route}: missing FAQ data`);
        for (const question of faq.mainEntity) {
          assert.ok(bodyText.includes(normalizeText(question.name)), `${route}: invisible FAQ question`);
          for (const paragraph of question.acceptedAnswer.text.split("\n\n")) {
            assert.ok(bodyText.includes(normalizeText(paragraph)), `${route}: invisible FAQ answer`);
          }
        }
      }
      if (route.startsWith("/reviews/")) {
        const review = structuredData.find((item) => item["@type"] === "Review");
        assert.ok(review?.author.name, `${route}: missing review author`);
        assert.ok(bodyText.includes(normalizeText(review.reviewBody)), `${route}: review excerpt must appear in visible text`);
        assert.ok(!review.reviewRating && !review.aggregateRating, `${route}: no invented ratings`);
      }
    } finally { window.close(); }
  }

  for (const [id, route] of references) {
    assert.ok(entities.has(id), `${route}: unresolved JSON-LD reference ${id}`);
  }

  // Follow links from the home page in the HTML available before hydration.
  const reachable = new Set(["/"]);
  for (const path of reachable) {
    for (const link of pageLinks.get(path)) {
      reachable.add(link.pathname);
      if (link.hash) {
        const id = decodeURIComponent(link.hash.slice(1));
        assert.ok(pageIds.get(link.pathname).has(id), `${path}: missing target ${link.pathname}${link.hash}`);
      }
    }
  }
  assert.deepEqual([...sitemapPaths].filter(path => !reachable.has(path)), [], "Unreachable sitemap pages");

  const discovery = await request("/llms.txt");
  assert.equal(discovery.status, 200);
  const discoveryText = await discovery.text();
  assert.doesNotMatch(discoveryText, /pages\.innoprog\.ru/i, "llms.txt must use current site addresses");
  for (const url of urls.filter((url) => new URL(url).pathname.startsWith("/children"))) {
    assert.ok(discoveryText.includes(url), `Missing children page in llms.txt: ${url}`);
  }

  for (const route of ["/", "/python-course?utm_source=seo-test&ref=example", "/reviews/kirill", "/children/courses/python?utm_source=seo-test", "/children/stories/amir"]) {
    const response = await requestWithHost(route, "www.innoprog.ru");
    assert.equal(response.status, 308, `www redirect: ${route}`);
    assert.equal(new URL(response.location).href, new URL(`${origin}${route}`).href, `www path and query: ${route}`);
  }
  for (const route of ["/main", "/main?utm_source=seo-test&utm_campaign=legacy"]) {
    const response = await request(route);
    await response.text();
    assert.equal(response.status, 308, `legacy redirect: ${route}`);
    assert.equal(new URL(response.headers.get("location"), baseUrl).pathname, "/");
    assert.equal(new URL(response.headers.get("location"), baseUrl).search, new URL(route, baseUrl).search);
  }
  for (const route of ["/reviews?direction=python", "/reviews?direction=python&review=andrey"]) {
    const response = await request(route);
    const { document } = readDocument(await response.text());
    assert.equal(response.status, 200, route);
    assert.match(response.headers.get("x-robots-tag") || "", /noindex, follow/i, route);
    assert.match(document.querySelector('meta[name="robots"]')?.content || "", /noindex, follow/i, route);
    assert.match(document.querySelector('meta[name="googlebot"]')?.content || "", /noindex, follow/i, route);
    assert.equal(document.querySelector('link[rel="canonical"]')?.href, `${origin}/reviews`, route);
  }
  for (const route of ["/not-found", "/seo-test-missing-page", "/olympiads/invalid-test", "/reviews/seo-test-missing-story"]) {
    const response = await request(route);
    const html = await response.text();
    assert.equal(response.status, 404, route);
    assert.match(html, /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i, route);
  }
  for (const route of ["/application", "/application/success"]) {
    const response = await request(route);
    const html = await response.text();
    assert.match(html, /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i, route);
  }
  for (const route of ["/blog/unknown-article", "/blog/python-razrabotchik-s-nulya/missing"]) {
    const response = await request(route);
    assert.equal(response.status, 404, route);
    assert.match(await response.text(), /noindex/i, route);
  }
  console.log(`SEO HTTP checks passed: ${urls.length} sitemap pages, JSON-LD/visible FAQ, story indexing, www/query redirects, filtered reviews and 404s.`);
} finally {
  if (server) {
    server.kill("SIGTERM");
    const timer = setTimeout(() => server.kill("SIGKILL"), 5000);
    await closed;
    clearTimeout(timer);
  }
}
assert.doesNotMatch(output, /NoFallbackError|unhandledRejection|uncaughtException|Error:/i);
