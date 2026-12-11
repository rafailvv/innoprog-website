import { afterEach, describe, expect, it } from "vitest";
import { childrenCoursePaths } from "./children/courses/course-paths";
import { applicationSuccessHref } from "./applicationSuccess";
import { childrenCoursePathForDirection, courseDirectionForPath, courseDirectionForThanks } from "./courseApplications";
import { clearInlineLeadEntry, inlineLeadEntry, leadEntryForTrigger, rememberInlineLeadEntry } from "./leadEntrySelection";

afterEach(clearInlineLeadEntry);

describe("course lead-entry attribution", () => {
  function element(html: string) {
    const container = document.createElement("div");
    container.innerHTML = html;
    return container.firstElementChild!;
  }

  it.each([
    ["<a data-site-trial data-child-course-trial><span></span></a>", "hero-trial"],
    ["<header><a data-application-open data-site-trial><span></span></a></header>", "header-trial"],
    ["<div data-site-footer><a data-site-trial><span></span></a></div>", "footer-trial"],
    ["<a data-course-trial-section><span></span></a>", "trial-section"],
    ["<a data-course-faq-trial><span></span></a>", "faq-trial"],
    ["<button data-application-open data-tariff-plan='junior'><span></span></button>", "tariff-junior"],
    ["<button data-application-open data-tariff-plan='middle'><span></span></button>", "tariff-middle"],
  ])("identifies %s from a nested click target", (html, entry) => {
    expect(leadEntryForTrigger(element(html).querySelector("span"))).toBe(entry);
  });

  it("keeps the anchor source through the shared form and scopes it to its original path", () => {
    const course = "/children/courses/python";
    const header = element('<header><a href="#application"><span></span></a></header>');
    const menu = element('<a href="#application" data-child-course-menu-application>Подобрать направление</a>');
    rememberInlineLeadEntry(header.querySelector("span")!, course);
    expect(applicationSuccessHref("trial", course, inlineLeadEntry(course))).toBe("/thanks/children-python");
    expect(inlineLeadEntry("/children/courses/web-development")).toBeUndefined();
    rememberInlineLeadEntry(menu, course);
    expect(applicationSuccessHref("trial", course, inlineLeadEntry(course))).toBe("/thanks/children-python");
    clearInlineLeadEntry();
    expect(inlineLeadEntry(course)).toBeUndefined();
  });

  it.each(Object.values(childrenCoursePaths))("returns to the originating course %s", (path) => {
    const direction = courseDirectionForPath(path)!;
    expect(childrenCoursePathForDirection(direction)).toBe(path);
  });

  it("uses the same adult course page for all entries, including tariff forms", () => {
    expect(applicationSuccessHref("trial", "/python-course", "hero-trial")).toBe("/thanks/python");
    expect(applicationSuccessHref("trial", "/python-course", "footer-trial")).toBe("/thanks/python");
    expect(applicationSuccessHref("employer-pricing", "/tariffs/python-course", "tariff-employer")).toBe("/thanks/python?type=employer-pricing");
  });

  it("opens the children landing confirmation for shared children forms", () => {
    expect(applicationSuccessHref("trial", "/children")).toBe("/thanks/children?type=trial");
    expect(applicationSuccessHref("pricing", "/children")).toBe("/thanks/children?type=pricing");
    expect(childrenCoursePathForDirection("python")).toBeUndefined();
  });

  it("keeps base links and rejects an entry made for another audience", () => {
    expect(courseDirectionForThanks("/thanks/python")).toBe("python");
    expect(courseDirectionForThanks("/thanks/python/hero-consultation")).toBe("python");
    expect(courseDirectionForThanks("/thanks/children-python/employer-pricing")).toBeUndefined();
    expect(courseDirectionForThanks("/thanks/python/unknown")).toBeUndefined();
    expect(applicationSuccessHref("course-selection", "/", "doubts")).toBe("/thanks/home/doubts?type=course-selection");
  });
});
