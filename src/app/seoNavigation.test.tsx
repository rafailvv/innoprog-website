import { childrenCoursePaths } from "./children/courses/course-paths";
import { PassThrough } from "node:stream";
import React from "react";
import { renderToPipeableStream } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import App from "./App";
import { ADULT_COURSE_LINKS, CHILD_COURSE_LINKS, STUDENT_STORIES_LINK } from "./courseNavigation";
import sitemap from "./sitemap";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), back: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => null,
}));

function renderReadyHtml(element: React.ReactElement): Promise<string> {
  return new Promise((resolve, reject) => {
    const output = new PassThrough();
    output.setEncoding("utf8");
    let html = "";
    output.on("data", (chunk: string) => { html += chunk; });
    output.on("end", () => resolve(html));
    output.on("error", reject);
    const renderer = renderToPipeableStream(element, {
      onAllReady: () => renderer.pipe(output),
      onError: reject,
    });
  });
}

describe("server-rendered navigation", () => {
  it.each([
    "pythonCourse", "dataScienceCourse", "frontendCourse", "dataAnalystCourse",
    "cppCourse", "mobileDeveloperCourse", "unrealEngineCourse", "javaCourse", "mlEngineerCourse",
  ] as const)("retains a desktop viewport cover for a mobile-ready course on %s", async (page) => {
    const d = new DOMParser().parseFromString(await renderReadyHtml(<App initialRoute={{ page }} />), "text/html");
    const shell = d.querySelector(".site-shell");
    // The same response serves phones and desktops: phones can paint this
    // ready tree immediately; CSS must have an overlay available on desktops.
    expect(shell?.classList.contains("site-shell--mobile")).toBe(true);
    expect(shell?.classList.contains("site-shell--ready")).toBe(true);
    expect(shell?.querySelector(".site-loader")).not.toBeNull();
    expect(shell?.firstElementChild?.classList.contains("site-loader")).toBe(true);
  });
  it.each(["home", "tariffs", "about", "reviews"] as const)("exposes children destinations on %s before JavaScript", async (page) => {
    const d = new DOMParser().parseFromString(await renderReadyHtml(<App initialRoute={{ page }} />), "text/html");
    for (const href of ["/children", ...CHILD_COURSE_LINKS.map(x => x.href)]) {
      expect(d.querySelector(`a[href="${href}"]`), href).not.toBeNull();
    }
    const menu = d.querySelector('nav[aria-label="Мобильное меню"]');
    expect(menu?.querySelector(`a[href="${STUDENT_STORIES_LINK.href}"]`)?.textContent).toBe(STUDENT_STORIES_LINK.label);
    expect(menu?.hasAttribute("hidden")).toBe(true);
    expect(menu?.getAttribute("aria-hidden")).toBe("true");
  });
  it("keeps public course dates and excludes education disclosures", () => {
    const entries = sitemap();
    const dates = new Map(entries.map(({ url, lastModified }) => [new URL(url).pathname, new Date(lastModified!).toISOString()]));
    for (const { href } of ADULT_COURSE_LINKS) {
      expect(dates.get(href)).toBe("2026-12-12T00:00:00.000Z");
    }
    for (const path of ["/children", ...Object.values(childrenCoursePaths)]) {
      const date = path === childrenCoursePaths.python ? "2026-12-22" : "2026-12-12";
      expect(dates.get(path)).toBe(`${date}T00:00:00.000Z`);
    }
    expect(entries.some(({ url }) => new URL(url).pathname.startsWith("/sveden/"))).toBe(false);
    expect(new Date(entries.find(x => x.url.endsWith("/children/stories/amir"))!.lastModified!).toISOString()).toBe("2026-10-14T00:00:00.000Z");
  });
});
