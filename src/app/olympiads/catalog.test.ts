import { describe, expect, it } from "vitest";
import {
  catalog,
  entry,
  match,
  classify,
  recommend,
  forecast,
  moscow,
  stages,
  matchesGrade,
} from "./catalog";
import { difficulty } from "./difficulty";

const now = "2026-12-12T14:00";
const item = (slug: string) => catalog.find((i) => i.slug === slug)!;
describe("Каталог олимпиад", () => {
  it("covers every grade, with distinct slugs, descriptions, sources and dated stages", () => {
    expect(new Set(catalog.map((i) => i.slug)).size).toBe(catalog.length);
    for (let grade = 1; grade <= 11; grade++)
      expect(catalog.some((i) => matchesGrade(i.grades, grade))).toBe(true);
    for (const i of catalog) {
      expect(difficulty(i).explanation?.length).toBeGreaterThan(50);
      expect(i.level === null || [0, 1, 2, 3].includes(i.level)).toBe(true);
      for (const link of [i.site, i.archive, i.calendar, i.register, i.sample, i.extra].filter(Boolean)) {
        expect(new URL(link).protocol).toBe("https:");
      }
      for (const event of i.events) {
        expect(Date.parse(event.date)).toBeGreaterThan(0);
        if (event.entry) expect(event.start <= event.date).toBe(true);
      }
    }
  });
  it("reads a message and uses the forecast only for the corresponding contest", () => {
    const p = classify("Учусь в восьмом классе. Пишу на Python, раньше не участвовала");
    expect(p.grade).toBe(8);
    expect(forecast(item("mosh"), { ...p, bands: { mosh: 4 } })).toBe("45–75%");
    expect(forecast(item("mosh"), { ...p, bands: { mosh: 0 } })).toBeNull();
    expect(recommend({ ...p, bands: { mosh: 5, scratch: 5 } }, now).map((r) => r.item.slug)).not.toContain(
      "scratch",
    );
  });
  it("matches Russian names and aliases", () => {
    expect(match(item("belchonok"), "БЕЛЬЧОНОК")).toBe(true);
    expect(match(item("mosh"), "мош")).toBe(true);
  });
  it("keeps invitational finals and older cohorts out of open entry", () => {
    expect(entry(item("mosh"), now, 8)).toBeTruthy();
    expect(entry(item("mosh"), now, 11)).toBeFalsy();
    expect(stages(item("mosh"), now, 11)[0].date).toBe("2027-02-14");
    expect(entry(item("technocup"), now)).toBeFalsy();
    expect(entry(item("belchonok"), moscow(Date.parse("2027-01-12T09:59Z")))).toBeTruthy();
    expect(entry(item("belchonok"), moscow(Date.parse("2027-01-12T10:00Z")))).toBeFalsy();
    expect(catalog.some((i) => entry(i, "2027-06-01T12:00"))).toBe(false);
  });
  it("uses grade, prior outcomes and skills rather than the ministry level", () => {
    const p = classify("Я в 8-м классе. Пишу на Python, знаю массивы, раньше не участвовал, хочу успеть.");
    expect(p).toMatchObject({ grade: 8, experience: "basic", goal: "contest", record: "first" });
    const options = recommend(p, now);
    expect(options[0].item.slug).toBe("put-v-it");
    expect(options.map(({ item }) => item.slug)).toContain("mosh");
    for (const o of options) expect(entry(o.item, now, p.grade)).toBeTruthy();
    expect(forecast(item("mosh"), p)).toMatch(/%/);
    expect(forecast({ ...item("mosh"), level: 3 }, p)).toBe(forecast(item("mosh"), p));
    expect(forecast(item("kit"), p)).toBeNull();
    expect(forecast(item("mosh"), classify("8 класс, Python"))).toBeNull();
    expect(classify("Я в 8 кл, на Python пишу").grade).toBe(8);
    expect(recommend(classify("мне 11 лет"), now)).toEqual([]);
    expect(recommend(classify("1 класс поступление"), now)).toEqual([]);
    expect(classify("11 класс, прошел отбор, решаю графы")).toMatchObject({
      grade: 11,
      record: "qualified",
      experience: "advanced",
    });
  });
});

import { files } from "./Logo";
import { archiveYears, pastEvents, years } from "./seasons";
import { existsSync } from "node:fs";

it("resolves every logo and separates archived stages from admission", () => {
  for (const item of catalog) {
    expect(existsSync("public/children/olympiads/" + files[item.slug])).toBe(true);
  }
  expect(archiveYears(catalog.find((i) => i.slug === "mosh")!)).toEqual(["2025", "2024", "2023"]);
  for (const year of years) {
    const dates = pastEvents(year, catalog, 0);
    expect(dates.length).toBeGreaterThan(60);
    for (const { e, source } of dates) {
      expect(e.date >= year + "-07-01" && (e.end || e.date) < +year + 1 + "-08-01").toBe(true);
      expect(e.entry).toBeFalsy();
      expect(source).toMatch(/^https:\/\/olimpiada\.ru\/activity\/\d+\/events\/\d+\?year=\d+$/);
    }
  }
  expect(pastEvents("2025", catalog, 8).some(({ e }) => e.label.includes("10–11 классов"))).toBe(false);
});

import { area, candidatesFor } from "./catalog";

it("keeps all eligible listings in the catalog and bounds each signed model request", () => {
  for (let grade = 1; grade <= 11; grade++) {
    const choices = candidatesFor(classify(grade + " класс"), now);
    expect(choices.length).toBeLessThanOrEqual(20);
    expect(choices.every((i) => matchesGrade(i.grades, grade) && i.level !== 0)).toBe(true);
  }
  for (const [text, direction] of [
    ["робототехника", "robotics"],
    ["машинное обучение", "ai"],
  ]) {
    const p = classify("10 класс, " + text);
    expect(area(candidatesFor(p, now)[0])).toBe(direction);
    expect(area(recommend(p, now)[0].item)).toBe(direction);
  }
  expect(entry(item("mosh-robo"), now, 7)).toBeFalsy();
  expect(entry(item("mosh-robo"), now, 9)).toBeTruthy();
  expect(entry(item("mosh-robo"), "2026-12-14T23:59", 9)).toBeFalsy();
  expect(entry(item("nto-ai"), now, 10)).toBeFalsy();
  expect(forecast(item("nto-ai"), { ...classify("10 класс, Python, прошёл отбор"), bands: {} })).toBeNull();
});
