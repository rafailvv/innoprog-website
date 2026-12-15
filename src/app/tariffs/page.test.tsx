import professionalPrograms from "../../imports/shared/professionalPrograms.json";
import React from "react";
import { cleanup, fireEvent, render, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import TariffsPage from "./page";
import { courseTariffsJsonLd } from "../seo";
import App from "../App";
import { CourseTariffCards } from "../../imports/shared/CourseTariffCards";
import { adultCoursePrices, coursePromoThrough, courseTariffKeys, courseTaxExample, formatRubles } from "../../imports/shared/standardCoursePricing";

afterEach(cleanup);

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    back: vi.fn(),
    forward: vi.fn(),
    prefetch: vi.fn(),
    push: vi.fn(),
    refresh: vi.fn(),
    replace: vi.fn(),
  }),
}));

describe("tariffs contact details", () => {
  it("renders the complete education email address and mail link", () => {
    const html = renderToStaticMarkup(<TariffsPage />);

    expect(html).toContain('href="mailto:education@innoprog.ru"');
    expect(html).toContain("Email: education@innoprog.ru");
    expect(html).not.toContain("educatio@innoprog.ru");
  });

  it("shows two plans with four lessons each and retains the benefit list", () => {
    const html = renderToStaticMarkup(<TariffsPage />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    const cards = [...doc.querySelectorAll("[data-tariff-card]")];

    expect(cards.map((card) => card.querySelector("h2")?.textContent)).toEqual(["Junior", "Middle"]);
    const includes = (card: Element, feature: string) => {
      const row = Array.from(card.querySelectorAll("li")).find((item) => item.textContent?.includes(feature));
      return Boolean(row?.querySelector("svg.lucide-check"));
    };
    for (const card of cards) {
      expect(includes(card, "Возможность стажировки во время обучения")).toBe(true);
      expect(includes(card, "4 индивидуальных занятия в месяц")).toBe(true);
      expect(includes(card, "Диплом ИТ-школы ИННОПРОГ о прохождении курса")).toBe(true);
      expect(includes(card, "Диплом о профессиональной переподготовке")).toBe(true);
    }
    for (const feature of ["HR-консультации", "Английский для работы в IT", "2 тестовых собеседования"]) {
      expect(cards.map((card) => includes(card, feature))).toEqual([false, true]);
    }
  });

  it("shows only the tariff comparison, including the plain-text refund summary, on a course route", () => {
    const doc = new DOMParser().parseFromString(
      renderToStaticMarkup(<App initialRoute={{ page: "tariffs", course: "python" }} />),
      "text/html",
    );
    const benefits = doc.querySelector('[data-course-tariff-comparison] ul[aria-label="Условия оплаты"]');
    expect(benefits?.querySelector("li span")?.textContent).toBe("Поможем оформить налоговый вычет до 18\u00a0576\u00a0₽");
    expect(benefits?.querySelector("li a")).toBeNull();
    expect(doc.querySelector(".site-main-header-surface")).toBeNull();
    expect(doc.querySelector(".site-review-page__footer")).toBeNull();
    expect(doc.querySelector("#tariff-payment, #tariff-tax, #tariff-faq")).toBeNull();
    expect(doc.body.textContent).not.toContain("точные условия сообщит банк");
    expect(renderToStaticMarkup(<TariffsPage />)).toContain('id="tariff-payment"');
    expect(courseTaxExample("dataScience", "middle")).toMatchObject({ paid: 163303, refund: 19500 });
  });

  it("shows minimum installment prices and short payment labels on the general page", () => {
    const { getByRole, container } = render(<CourseTariffCards />);
    const rates = () => [...container.querySelectorAll("[data-tariff-monthly]")].map((rate) => rate.textContent);
    expect(rates()).toEqual([3655, 5670].map((rate) => `от ${formatRubles(rate)} / мес.`));
    expect(container.textContent).toContain("рассрочка на 36 месяцев");
    expect(container.textContent).not.toContain("без рассрочки и кредитов");
    fireEvent.click(getByRole("radio", { name: "Оплата частями без рассрочки" }));
    expect(rates()).toEqual([11990, 13590].map((rate) => `${formatRubles(rate)} / мес.`));
    expect(container.textContent?.match(/без рассрочки и кредитов/g)).toHaveLength(2);
    expect(container.textContent).not.toContain("оплата раз в месяц");
    expect(container.textContent).not.toContain("одним платежом");
    expect(container.querySelector("[data-tariff-card] h3")).toBeNull();
  });

  it("opens monthly payment from a course pricing link", () => {
    const originalUrl = window.location.href;
    window.history.replaceState({}, "", "?payment=monthly");
    try {
      const { getByRole } = render(<CourseTariffCards course="dataAnalyst" />);
      expect(getByRole("radio", { name: "Оплата частями без рассрочки" })).toBeChecked();
    } finally {
      window.history.replaceState({}, "", originalUrl);
    }
  });

  it("renews the price period weekly at midnight Moscow time", () => {
    expect(coursePromoThrough(Date.parse("2026-12-09T23:59:59+03:00"))).toBe("9 декабря");
    expect(coursePromoThrough(Date.parse("2026-12-10T00:00:00+03:00"))).toBe("16 декабря");
    expect(coursePromoThrough(Date.parse("2026-12-17T00:00:00+03:00"))).toBe("23 декабря");
  });

  it.each(courseTariffKeys)("shows each payment mode and the full price for %s", (course) => {
    const { getByRole, container } = render(<CourseTariffCards course={course} />);
    const cards = [...container.querySelectorAll<HTMLElement>("[data-tariff-card]")];
    const planKeys = ["junior", "middle"] as const;
    const displayedRates = () => cards.map((card) => card.querySelector("[data-tariff-monthly]")?.textContent);

    expect(displayedRates()).toEqual(planKeys.map((plan) => `${formatRubles(adultCoursePrices[course][plan].installment)} / мес.`));
    fireEvent.click(getByRole("radio", { name: "Оплата частями без рассрочки" }));
    expect(cards.map((card) => card.querySelector("del")?.textContent)).toEqual([18734, 23034].map((rate) => `${formatRubles(rate)} / мес.`));
    expect(cards.map((card) => card.querySelector("[data-course-promo]")?.textContent?.split("%")[0])).toEqual(["до −36", "до −41"]);
    const offers = courseTariffsJsonLd(course).itemListElement.map(entry => entry.item);
    expect(displayedRates()).toEqual(offers.map(offer => `${formatRubles(Number(offer.price))} / мес.`));
    expect(displayedRates()).toEqual([11990, 13590].map((rate) => `${formatRubles(rate)} / мес.`));
    expect(container.textContent).not.toContain("без рассрочки и кредитов");
    expect(container.textContent).not.toContain("оплата раз в месяц");
    for (const [index, plan] of planKeys.entries()) {
      expect(cards[index].textContent).toContain(formatRubles(adultCoursePrices[course][plan].upfront));
      expect(cards[index].textContent).toContain(formatRubles(adultCoursePrices[course][plan].months * (plan === "junior" ? 11990 : 13590)));
    }
    expect(adultCoursePrices[course].extensions).toHaveLength(4);
    for (const extension of adultCoursePrices[course].extensions) {
      expect(within(cards[1]).getByText(extension).closest("li")?.querySelector("svg.lucide-check")).toBeTruthy();
    }
    for (const [index, card] of cards.entries()) {
      expect(within(card).getByText("Возможность стажировки во время обучения").closest("li")?.querySelector("svg.lucide-check")).toBeTruthy();
      expect(card.querySelector('ul[aria-label^="Что входит"] strong:first-of-type')?.textContent).toContain(`обучения, ${professionalPrograms[course][index === 0 ? "junior" : "middle"].hours} ак. ч.`);
      expect(within(card).getByText("4 индивидуальных занятия в месяц").tagName).toBe("STRONG");
      expect(within(card).getByText(/одним платежом$/).textContent).toMatch(/одним платежом$/);
    }
  });
});
