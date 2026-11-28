import { render, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import MainScreenMobile from "../imports/MainScreenMobile/MainScreenMobile";
import { HomeAudience } from "./components/HomeAudience";
import HomePage, { metadata as homeMetadata } from "./page";
import { GET as getRobots } from "./robots.txt/route";
import sitemap from "./sitemap";

vi.mock("./App", async () => {
  const { default: DesktopHome } = await import("../imports/MainScreenDesktop/MainScreenDesktop");
  return {
    default: ({ homeBeforeCourses }: { homeBeforeCourses?: ReactNode }) =>
      <DesktopHome beforeCourses={homeBeforeCourses} />,
  };
});
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

describe("home audience section", () => {
  it.each([
    ["mobile home layout", <MainScreenMobile beforeCourses={<HomeAudience />} />],
  ])("shows four audience groups before the catalog in %s", (_layout, page) => {
    const document = new DOMParser().parseFromString(renderToStaticMarkup(page), "text/html");
    const audience = document.getElementById("komu-podoydet")!;
    const courses = document.getElementById("courses")!;
    expect(audience.compareDocumentPosition(courses) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect([...audience.querySelectorAll("h3")].map((heading) => heading.textContent)).toEqual([
      "С нуля", "Меняю профессию", "Уже работаю и хочу расти", "Школьник от 9 до 17 лет",
    ]);
    expect([...audience.querySelectorAll("a")].map((link) => link.getAttribute("href"))).toEqual([
      "/free-courses", "/python-course", "/frontend-developer-course",
      "/data-analyst-course", "/data-science-course", "/ml-engineer-course", "/children",
    ]);
  });

  it("keeps the audience section hidden on the published home page", () => {
    const document = new DOMParser().parseFromString(renderToStaticMarkup(<HomePage />), "text/html");
    expect(document.getElementById("komu-podoydet")).toBeNull();
    expect(document.getElementById("courses")).not.toBeNull();
  });

  it("keeps the canonical home page indexable and only lists it in the sitemap", async () => {
    expect(homeMetadata.robots).toMatchObject({ index: true, follow: true });
    const robots = await getRobots().text();
    expect(robots).toMatch(/^Allow: \/$/m);
    expect(robots).not.toMatch(/^Disallow: \/preview\/home$/m);
    const paths = sitemap().map(({ url }) => new URL(url).pathname);
    expect(paths.filter((path) => path === "/")).toHaveLength(1);
    expect(paths).not.toContain("/preview/home");
  });

  it("realigns a direct audience link after the section mounts", async () => {
    const previousUrl = window.location.href;
    window.history.replaceState(null, "", "/#komu-podoydet");
    const { getByRole, unmount } = render(<HomeAudience />);
    try {
      const section = getByRole("region", { name: "Кому подойдёт обучение?" });
      section.scrollIntoView = vi.fn();
      await waitFor(() => expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: "instant" }));
    } finally {
      unmount();
      window.history.replaceState(null, "", previousUrl);
    }
  });
});
