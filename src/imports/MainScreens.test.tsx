import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SiteFooterContent } from "../app/components/SiteFooterContent";
import MainScreenDesktop from "./MainScreenDesktop/MainScreenDesktop";
import MainScreenMobile from "./MainScreenMobile/MainScreenMobile";

// Approved course durations shown on the landing cards (desktop carousel and
// mobile carousel render the same nine courses in the same order).
const APPROVED_LANDING_PERIODS = [
  ["/python-course", "от 10 месяцев"],
  ["/data-science-course", "от 12 месяцев"],
  ["/frontend-developer-course", "от 9 месяцев"],
  ["/data-analyst-course", "от 8 месяцев"],
  ["/cpp-developer-course", "от 9 месяцев"],
  ["/mobile-developer-course", "от 10 месяцев"],
  ["/unreal-engine-course", "от 10 месяцев"],
  ["/java-developer-course", "от 10 месяцев"],
  ["/ml-engineer-course", "от 11 месяцев"],
] as const;

const APPROVED_COURSES: readonly string[] = APPROVED_LANDING_PERIODS.map(([course]) => course);

function publishedLandingPeriods(html: string) {
  const ordered = [...html.matchAll(/href="(\/[a-z-]+-course)"/g)]
    .map((match) => ({ course: match[1], index: match.index ?? 0 }))
    .filter(({ course }) => APPROVED_COURSES.includes(course))
    .sort((left, right) => left.index - right.index);

  // Navigation menus also link to courses; only the landing cards publish a
  // duration chip between their href and the next course link.
  const cards = ordered.flatMap((card, index) => {
    const end = index + 1 < ordered.length ? ordered[index + 1].index : html.length;
    const period = html.slice(card.index, end).match(/от \d+ месяцев/)?.[0];
    return period ? [{ course: card.course, period }] : [];
  });

  const copies = cards.length / APPROVED_COURSES.length;
  expect(copies).toBeGreaterThan(0);
  expect(Number.isInteger(copies), `expected ${APPROVED_COURSES.length} course cards per copy, found ${cards.length}`).toBe(true);
  expect(cards.map(({ course }) => course)).toEqual(
    Array.from({ length: copies }, () => APPROVED_COURSES).flat(),
  );

  return cards.map(({ course, period }) => [course, period] as const);
}

describe("main screen server markup", () => {
  it("renders the centralized footer with legal navigation", () => {
    const footer = renderToStaticMarkup(<SiteFooterContent landmark />);
    expect(footer).toContain('href="/sveden/common"');
    expect(footer).toContain('href="/privacy"');
    expect(footer).toContain('href="/oferta"');
    expect(footer).toContain('href="/software-operation-manual"');
    expect(footer).toContain('href="/functional-characteristics"');
    expect(footer).toContain("Сведения об образовательной организации");
    expect(footer).toContain('href="tel:+79586067980">+7 (958) 606-79-80</a>');
    expect(footer).toContain('href="mailto:education@innoprog.ru">Email: education@innoprog.ru</a>');
  });

  it.each([
    ["desktop", MainScreenDesktop],
    ["mobile", MainScreenMobile],
  ] as const)("renders the complete %s screen", (name, Screen) => {
    const html = renderToStaticMarkup(<Screen />);
    const page = new DOMParser().parseFromString(html, "text/html");
    expect(page.querySelector('a[href="/java-developer-course"] h3')?.textContent)
      .toBe("Java-разработчик + ИИ");
    if (name === "desktop") {
      const cards = [...page.querySelectorAll('.site-desktop-direction-card[href$="-course"]:has(h3)')];
      const aiCards = cards.filter(card => card.querySelector("h3")?.textContent?.endsWith(" + ИИ"));
      expect(aiCards.map(card => card.getAttribute("href"))).toEqual([
        "/python-course", "/data-science-course", "/frontend-developer-course",
        "/data-analyst-course", "/java-developer-course", "/ml-engineer-course",
      ]);
      for (const card of cards) {
        const labels = [...card.querySelectorAll(".site-desktop-direction-hover__tag-row:last-child span")]
          .map(tag => tag.textContent);
        expect(labels).toEqual(aiCards.includes(card) ? ["Стажировка", "+ ИИ"] : ["Стажировка"]);
      }
    }

    expect(html).toContain("Уже во время обучения можно попасть на стажировку и поработать в команде над реальными задачами ИТ-компаний");
    expect(html).toContain("По окончании обучения вы сможете оформить налоговый вычет и вернуть 13% от стоимости обучения");
    const landingPeriods = publishedLandingPeriods(html);
    expect(landingPeriods).toEqual(
      Array.from(
        { length: landingPeriods.length / APPROVED_LANDING_PERIODS.length },
        () => APPROVED_LANDING_PERIODS,
      ).flat(),
    );
    expect(html).toContain("(1) Диплом ИТ-школы ИННОПРОГ подтверждает прохождение курса и освоение программы по выбранному направлению");
    expect(html).toContain("(2) Диплом о профессиональной переподготовке подтверждает получение квалификации. Сведения вносятся в ФИС ФРДО");
    expect(html).toContain('alt="Диплом ИТ-школы ИННОПРОГ о прохождении курса"');
    expect(html).not.toContain("Официальный диплом ИТ-школы ИННОПРОГ");
    expect(html).not.toContain("государственный реестр");
    expect(html).toContain('href="/consent"');
    expect(html).toContain('href="/advertising-consent"');
    expect(html).not.toContain("До занятия ничего не платите и ни к чему не обязаны");
    expect(html).toMatch(/data-site-trial=/);
    expect(html).toContain("Я даю");
    expect(html).toContain("Форма защищена Yandex SmartCaptcha");
    expect(html).not.toContain("(необязательно)");
    expect(html).not.toContain("Нажимая на кнопку, вы даете");
  });
});
