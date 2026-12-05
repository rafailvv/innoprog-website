import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import Page, { generateMetadata } from "./[slug]/page";
import { childrenCourses, childrenCoursePath } from "./course-data";
import { getChildrenCourseFaq } from "./course-faq";
import { childrenCoursePaths, childrenExamSlugs } from "./course-paths";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => null }));

describe("children course search content", () => {
  it.each(childrenCourses)("renders factual unique FAQ and synchronized JSON-LD for $slug", async course => {
    const document = new DOMParser().parseFromString(renderToStaticMarkup(await Page({ params: Promise.resolve({ slug: course.slug }) })), "text/html");
    const data = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(node => JSON.parse(node.textContent!));
    const faq = data.find(node => node["@type"] === "FAQPage");
    const faqSection = document.getElementById("course-section-faq")!;
    const items = getChildrenCourseFaq(course);
    const toggles = Array.from(faqSection.querySelectorAll("button[aria-controls]"));
    expect(toggles).toHaveLength(4);
    expect(faq.mainEntity).toHaveLength(4);
    toggles.forEach((toggle, index) => {
      const answer = document.getElementById(toggle.getAttribute("aria-controls")!);
      expect(toggle.getAttribute("aria-expanded")).toBe("false");
      expect(answer?.getAttribute("aria-hidden")).toBe("true");
      expect(answer?.querySelector("p")?.textContent).toBe(faq.mainEntity[index].acceptedAnswer.text);
      expect(faq.mainEntity[index].name).toBe(items[index].question);
    });
    expect(faqSection.querySelector('a[href="/blog/kak-vybrat-programmirovanie-rebenku"]')).not.toBeNull();
    const link = items[0].link!;
    expect(faqSection.querySelector(`a[href="${link.href}"]`)!.textContent).toBe(link.label);
    expect(childrenCourses.some(other => childrenCoursePath(other.slug) === link.href)).toBe(true);
    expect(link.href).not.toBe(childrenCoursePath(course.slug));
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    const heading = document.querySelector("h1")!;
    if (course.asset === "ai") {
      expect(heading.textContent).toBe("Нейросети Искусственный интеллект");
      expect(heading.querySelector("br")).not.toBeNull();
    } else {
      expect(heading.textContent).toBe(course.title);
    }
    expect(document.querySelector('a[href="#application"]')).not.toBeNull();
    const related = document.querySelector('section[aria-labelledby="related-directions"]')!;
    expect(related.querySelector(`a[href="${childrenCoursePaths.exam}"]`)).toBeNull();
    for (const [slug, href, label] of [
      [childrenExamSlugs.oge, childrenCoursePaths.oge, "Информатика ОГЭ"],
      [childrenExamSlugs.ege, childrenCoursePaths.ege, "Информатика ЕГЭ"],
    ]) {
      const button = related.querySelector(`a[href="${href}"]`);
      expect(button?.textContent?.trim() ?? null).toBe(course.slug === slug ? null : label);
    }
    const metadata = await generateMetadata({ params: Promise.resolve({ slug: course.slug }) });
    expect(metadata.alternates?.canonical).toContain(childrenCoursePath(course.slug));
    expect(metadata.title).toBe(course.seoTitle);
    expect(metadata.description).toBe(course.description);
  });
  it("links both exam courses from the combined landing page", async () => {
    const page = await Page({ params: Promise.resolve({ slug: "informatics-exams" }) });
    const document = new DOMParser().parseFromString(renderToStaticMarkup(page), "text/html");
    expect(document.querySelector(`main a[href="${childrenCoursePaths.oge}"]`)?.textContent?.trim()).toBe("Подробнее об ОГЭ");
    expect(document.querySelector(`main a[href="${childrenCoursePaths.ege}"]`)?.textContent?.trim()).toBe("Подробнее о ЕГЭ");
  });

  it.each([
    [childrenExamSlugs.oge, "ОГЭ", "ЕГЭ"],
    [childrenExamSlugs.ege, "ЕГЭ", "ОГЭ"],
  ])("shows the chosen exam in both the programme and application on %s", async (slug, exam, otherExam) => {
    const page = await Page({ params: Promise.resolve({ slug }) });
    const document = new DOMParser().parseFromString(renderToStaticMarkup(page), "text/html");
    expect(document.querySelector("#program")?.textContent).toContain(`Пробный вариант ${exam}`);
    expect(document.querySelector("#program")?.textContent).not.toContain(otherExam);
    expect(document.querySelector('[data-site-trial][href="#application"]')?.getAttribute("data-application-course"))
      .toBe(`Запись на курс «Индивидуальные занятия по информатике для ${exam}»`);
  });

  it("keeps unique programme-specific preparation and format answers", () => {
    for (const index of [0, 1, 3]) {
      expect(new Set(childrenCourses.map(course => getChildrenCourseFaq(course)[index].answer[0])).size).toBe(childrenCourses.length);
    }
    expect(getChildrenCourseFaq(childrenCourses.find(c => c.slug === "informatics-exams")!)[1].answer[0]).toContain("экзамен");
    expect(getChildrenCourseFaq(childrenCourses.find(c => c.slug === "game-development")!)[1].answer[0]).toContain("Unreal Engine");
    expect(getChildrenCourseFaq(childrenCourses.find(c => c.slug === "neural-networks")!)[1].answer[0]).toContain("ограничения модели");
  });
});
