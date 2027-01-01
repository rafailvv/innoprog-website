import { existsSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import Page, { generateMetadata, generateStaticParams } from "../[slug]/page";
import { previewPrefix } from "../../../preview";
import { childrenCourses } from "../course-data";
import { tutorCourse, tutorFaq, tutorTask } from "./content";
import TutorProjects from "./TutorProjects";

vi.mock("../../../preview", () => ({ localPreview: true, previewPrefix: "/children/courses/repetitor-po-informatike/assets" }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => null }));
afterEach(cleanup);

async function coursePage(slug: string) {
  const page = await Page({ params: Promise.resolve({ slug }) });
  return new DOMParser().parseFromString(renderToStaticMarkup(page), "text/html");
}

it("allows indexing outside the catalogue and shows Pavel Krotov and Grigory Chepel first", async () => {
  const [page, python] = await Promise.all([coursePage(tutorCourse.slug), coursePage("python")]);
  const names = (doc: Document) => Array.from(doc.querySelectorAll("#course-section-teachers h3"), node => node.textContent);
  const first = ["Кротов Павел", "Чепель Григорий"];
  expect(names(page)).toEqual([...first, ...names(python).filter(name => !first.includes(name ?? ""))]);
  expect(page.querySelector("h1")?.textContent).toBe(tutorCourse.title);
  expect(page.querySelector("[data-child-course-trial]")?.getAttribute("data-application-course")).toBe(tutorCourse.title);
  expect(page.querySelector("input[name=direction]")?.getAttribute("value")).toBe(tutorCourse.title);
  expect(new Set(Array.from(page.querySelectorAll("#course-section-skills article"), el => el.getAttribute("data-tone"))).size).toBe(4);
  expect(page.querySelectorAll("#course-section-faq button")).toHaveLength(tutorFaq.length);
  const meta = await generateMetadata({ params: Promise.resolve({ slug: tutorCourse.slug }) });
  expect(meta.robots).toMatchObject({
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  });
  expect(meta.alternates?.canonical).toBe("https://innoprog.ru/children/courses/repetitor-po-informatike");
  expect(meta.openGraph?.url).toBe(meta.alternates?.canonical);
  expect(page.querySelector("img[src*='tutor/hero']")?.getAttribute("src")).toContain(`${previewPrefix}/children/school/tutor/`);
  expect(childrenCourses).not.toContain(tutorCourse);
  expect(generateStaticParams()).toContainEqual({ slug: tutorCourse.slug });
  expect(page.querySelector("button[type=submit]")?.hasAttribute("disabled")).toBe(true);
  for (const { image, studentPhoto } of tutorCourse.examples) {
    for (const asset of [image, studentPhoto]) expect(existsSync(`public${asset.src.slice(previewPrefix.length)}`)).toBe(true);
  }
  for (const { icon } of tutorTask.questions) expect(existsSync(`public/practice/${icon}.webp`)).toBe(true);
});

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

it("updates the binary sum and weekly average and preserves both attempts", () => {
  render(<TutorProjects examples={tutorCourse.examples} />);
  click("Огонь со значением 2");
  click("Огонь со значением 1");
  expect(screen.getByRole("status")).toHaveTextContent("8 + 4 + 2 = 14");
  click("Следующий проект");
  expect(screen.getByRole("status")).toHaveTextContent("18°");
  click("Увеличить температуру");
  expect(screen.getByRole("status")).toHaveTextContent("18,1°");
  click("Предыдущий проект");
  expect(screen.getByRole("status")).toHaveTextContent("8 + 4 + 2 = 14");
  click("Следующий проект");
  expect(screen.getByRole("status")).toHaveTextContent("18,1°");
});

it("keeps the robot inside the field, respects obstacles and lets pupils undo or retry", () => {
  render(<TutorProjects examples={tutorCourse.examples} />);
  click("Предыдущий проект");
  expect(screen.getByRole("button", { name: "Влево" })).toBeDisabled();
  click("Вправо");
  expect(screen.getByRole("button", { name: "Вверх" })).toBeDisabled();
  ["Вправо", "Вверх", "Вправо", "Вверх", "Вправо", "Вправо"].forEach(click);
  expect(screen.getByRole("status")).toHaveTextContent("Посылка доставлена! Шагов — 7");
  click("Отменить шаг");
  expect(screen.getByRole("status")).toHaveTextContent("Шагов — 6");
  click("В начало маршрута");
  expect(screen.getByRole("status")).toHaveTextContent("Шагов — 0");
});
