import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import type { ComponentType } from "react";
import { courseFaqItems } from "./courseFaqData";
import { getCourseFaqItems, type CourseFaqDirection } from "./courseDirectionFaqData";
import * as programs from "./courseProgramData";
import { faqPageJsonLd } from "../app/seo";
import ChildrenCoursePage from "../app/children/courses/[slug]/page";
import { childrenCourses } from "../app/children/courses/course-data";
import PythonCourseDesktop from "./PythonCourseDesktop/PythonCourseDesktop";
import PythonCourseMobile from "./PythonCourseMobile/PythonCourseMobile";
import DataScienceCourseDesktop from "./DataScienceCourseDesktop/DataScienceCourseDesktop";
import DataScienceCourseMobile from "./DataScienceCourseMobile/DataScienceCourseMobile";
import FrontendCourseDesktop from "./FrontendCourseDesktop/FrontendCourseDesktop";
import FrontendCourseMobile from "./FrontendCourseMobile/FrontendCourseMobile";
import DataAnalystCourseDesktop from "./DataAnalystCourseDesktop/DataAnalystCourseDesktop";
import DataAnalystCourseMobile from "./DataAnalystCourseMobile/DataAnalystCourseMobile";
import CppCourseDesktop from "./CppCourseDesktop/CppCourseDesktop";
import CppCourseMobile from "./CppCourseMobile/CppCourseMobile";
import MobileDeveloperCourseDesktop from "./MobileDeveloperCourseDesktop/MobileDeveloperCourseDesktop";
import MobileDeveloperCourseMobile from "./MobileDeveloperCourseMobile/MobileDeveloperCourseMobile";
import UnrealEngineCourseDesktop from "./UnrealEngineCourseDesktop/UnrealEngineCourseDesktop";
import UnrealEngineCourseMobile from "./UnrealEngineCourseMobile/UnrealEngineCourseMobile";
import JavaCourseDesktop from "./JavaCourseDesktop/JavaCourseDesktop";
import JavaCourseMobile from "./JavaCourseMobile/JavaCourseMobile";
import MlEngineerCourseDesktop from "./MlEngineerCourseDesktop/MlEngineerCourseDesktop";
import MlEngineerCourseMobile from "./MlEngineerCourseMobile/MlEngineerCourseMobile";

const screens: readonly [CourseFaqDirection, string, string, programs.CourseProgramModule[], ComponentType][] = [
  ["python", "/python-course", "FastAPI", programs.pythonCourseProgramModules, PythonCourseDesktop],
  ["python", "/python-course", "FastAPI", programs.pythonCourseProgramModules, PythonCourseMobile],
  ["dataScience", "/data-science-course", "машинное обучение", programs.dataScienceCourseProgramModules, DataScienceCourseDesktop],
  ["dataScience", "/data-science-course", "машинное обучение", programs.dataScienceCourseProgramModules, DataScienceCourseMobile],
  ["frontend", "/frontend-developer-course", "TypeScript", programs.frontendCourseProgramModules, FrontendCourseDesktop],
  ["frontend", "/frontend-developer-course", "TypeScript", programs.frontendCourseProgramModules, FrontendCourseMobile],
  ["dataAnalyst", "/data-analyst-course", "DataLens", programs.dataAnalystCourseProgramModules, DataAnalystCourseDesktop],
  ["dataAnalyst", "/data-analyst-course", "DataLens", programs.dataAnalystCourseProgramModules, DataAnalystCourseMobile],
  ["cpp", "/cpp-developer-course", "CMake", programs.cppCourseProgramModules, CppCourseDesktop],
  ["cpp", "/cpp-developer-course", "CMake", programs.cppCourseProgramModules, CppCourseMobile],
  ["mobile", "/mobile-developer-course", "Flutter", programs.mobileDeveloperCourseProgramModules, MobileDeveloperCourseDesktop],
  ["mobile", "/mobile-developer-course", "Flutter", programs.mobileDeveloperCourseProgramModules, MobileDeveloperCourseMobile],
  ["unreal", "/unreal-engine-course", "Blueprint", programs.unrealEngineCourseProgramModules, UnrealEngineCourseDesktop],
  ["unreal", "/unreal-engine-course", "Blueprint", programs.unrealEngineCourseProgramModules, UnrealEngineCourseMobile],
  ["java", "/java-developer-course", "Spring Boot", programs.javaCourseProgramModules, JavaCourseDesktop],
  ["java", "/java-developer-course", "Spring Boot", programs.javaCourseProgramModules, JavaCourseMobile],
  ["mlEngineer", "/ml-engineer-course", "MLOps", programs.mlEngineerCourseProgramModules, MlEngineerCourseDesktop],
  ["mlEngineer", "/ml-engineer-course", "MLOps", programs.mlEngineerCourseProgramModules, MlEngineerCourseMobile],
];
const normalize = (text: string) => text.replace(/\s+/g, " ").trim();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => null }));

describe("individual course FAQ integration", () => {
  it.each(screens)("renders seven consistent FAQ answers for %s (%s)", (direction, path, marker, modules, Screen) => {
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(<Screen />);
    const rows = [...container.querySelectorAll(".site-course-faq-item")];
    const data = getCourseFaqItems(direction);
    const schema = faqPageJsonLd(data, path);
    expect(rows).toHaveLength(7);
    expect(data[0].question).not.toBe(courseFaqItems[0].question);
    expect(data[4].question).not.toBe(courseFaqItems[4].question);
    expect(data.reduce((sum, item) => sum + item.answer.length, 0)).toBeLessThanOrEqual(25);
    rows.forEach((row, index) => {
      expect(normalize(row.querySelector(".site-course-faq-question")!.textContent!)).toBe(schema.mainEntity[index].name);
      expect(normalize([...row.querySelectorAll(".site-course-faq-answer p")].map((paragraph) => paragraph.textContent!).join(" "))).toBe(normalize(schema.mainEntity[index].acceptedAnswer.text));
      const anchors = [...row.querySelectorAll("a")];
      expect(anchors.map((a) => a.getAttribute("href")).sort()).toEqual((data[index].links ?? []).map((link) => link.href).sort());
      anchors.forEach((anchor) => {
        expect(anchor.tabIndex).toBe(-1);
        expect(anchor.closest("p")!.textContent).not.toBe(anchor.textContent);
      });
    });
    const months = { python: 10, dataScience: 12, frontend: 9, dataAnalyst: 8, cpp: 9, mobile: 10, unreal: 10, java: 10, mlEngineer: 11 }[direction];
    expect(rows[1].textContent).toContain(`Обучение длится от ${months} месяцев`);
    expect(container.textContent).toContain(`Обучение от ${months} месяцев`);
    expect(rows[1].textContent).toContain(`Middle длится ${months + 4} месяцев`);
    expect(rows[1].querySelector('a[href="/tariffs"]')).not.toBeNull();
    expect(data[1].answer.slice(1)).toEqual(courseFaqItems[1].answer.slice(1));
    expect(rows[0].textContent!.toLocaleLowerCase()).toContain(marker.toLocaleLowerCase());
    expect(JSON.stringify(modules).toLocaleLowerCase()).toContain(marker.toLocaleLowerCase());
    const related = [...rows[4].querySelectorAll("a")];
    expect(related.filter(anchor => /^\/[a-z-]+-course$/.test(anchor.getAttribute("href")!)).length).toBeGreaterThan(0);
    related.forEach((anchor) => {
      expect(anchor.getAttribute("href")).toMatch(/^\/(?:[a-z-]+-course|blog\/(?:python-ili-frontend|analitik-dannyh-ili-data-scientist|data-scientist-ili-ml-inzhener))$/);
      expect(anchor.getAttribute("href")).not.toBe(path);
    });
    // Four shared conditions retain their complete base objects, including offer links.
    [2, 3, 5, 6].forEach((index) => expect(data[index]).toBe(courseFaqItems[index]));
  });

  it("provides distinct program answers for all nine directions", () => {
    const directions = [...new Set(screens.map(([direction]) => direction))];
    expect(directions).toHaveLength(9);
    for (const index of [0, 4]) expect(new Set(directions.map(key => getCourseFaqItems(key)[index].question)).size).toBe(9);
    expect(new Set(directions.map((direction) => getCourseFaqItems(direction)[0].answer.join(" "))).size).toBe(9);
  });

  it.each(childrenCourses)("renders the lesson format and teachers for $slug", async ({ slug, formatDescription }) => {
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(await ChildrenCoursePage({ params: Promise.resolve({ slug }) }));
    const link = container.querySelector('#course-section-format a[href="#course-section-teachers"]');
    if (formatDescription) {
      expect(link).toBeNull();
      const description = container.querySelector("#course-section-format p");
      expect(description?.textContent).toBe(formatDescription);
    } else {
      expect(link?.textContent).toBe("преподавателем");
      expect(normalize(link!.parentElement!.textContent!)).toBe("Ребёнок занимается с преподавателем один на один, сразу задаёт вопросы и получает обратную связь по своей работе");
    }
    const teachers = container.querySelector("#course-section-teachers");
    expect(teachers?.querySelector("h2")?.textContent).toBe("Преподаватели");
    const teacherNames = [...teachers!.querySelectorAll("article h3")].map((heading) => heading.textContent);
    const krotov = "Кротов Павел";
    const webLead = "Мурзин Иван";
    const webSecond = "Чепель Григорий";
    const sharedTeachers = ["Попкович Сергей", "Мягчилов Павел", krotov, webSecond, "Венедиктов Рафаил", "Караева Полина"];
    const gameTeachers = ["Таджидинов Джамбулат", "Дробышев Данила"];
    const aiTeachers = ["Афончиков Данил", "Агузаров Алан"];
    const defaultTeacherOrder = [...sharedTeachers, ...gameTeachers, ...aiTeachers, webLead];
    const krotovFirst = [krotov, ...defaultTeacherOrder.filter((name) => name !== krotov)];
    const courseTeacherOrder: Record<string, string[]> = {
      "game-development": [...gameTeachers, ...sharedTeachers, ...aiTeachers, webLead],
      "neural-networks": [...aiTeachers, ...sharedTeachers, ...gameTeachers, webLead],
      "olympiad-programming": krotovFirst,
      "oge-informatics": krotovFirst,
      "ege-informatics": krotovFirst,
      "web-development": [webLead, webSecond, ...defaultTeacherOrder.filter((name) => name !== webLead && name !== webSecond)],
    };
    expect(teacherNames).toEqual(courseTeacherOrder[slug] ?? defaultTeacherOrder);
    const preview = container.querySelector("#course-section-format video");
    const aiPoster = "/videos/children-neural-networks-lesson-poster-v1.webp";
    expect(preview?.hasAttribute("poster")).toBe(false);
    if (slug === "neural-networks") {
      expect(preview?.nextElementSibling?.outerHTML).toContain(aiPoster);
      expect(preview?.getAttribute("data-course-autoplay-video")).toBe("true");
    } else {
      expect(preview?.nextElementSibling?.outerHTML).not.toContain(aiPoster);
    }
    const course = [...container.querySelectorAll('script[type="application/ld+json"]')].map((script) => JSON.parse(script.textContent!)).find((item) => item["@type"] === "Course");
    expect(course.hasCourseInstance.instructor).toBeUndefined();
  });
});
