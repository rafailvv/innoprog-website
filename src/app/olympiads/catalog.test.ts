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
  finished,
} from "./catalog";
import { difficulty } from "./difficulty";

const now = "2026-12-12T14:00";
const item = (slug: string) => catalog.find((i) => i.slug === slug)!;
describe("Каталог олимпиад", () => {
  it("uses profile eligibility and distinguishes observed registration from an announced start", () => {
    expect(matchesGrade(item("gazprom-ikt").grades, 8)).toBe(true);
    expect(matchesGrade(item("foxford-informatics").grades, 7)).toBe(false);
    expect(entry(item("roboart-code"), now)).toBeUndefined();
    expect(entry(item("roboart-code"), "2026-12-13T10:00")?.start).toBeUndefined();
    expect(entry(item("roboart-code"), "2026-12-13T10:00")?.date).toBe("2027-03-11");
    expect(entry(item("mosh-robo"), "2026-12-13T10:00", 7)).toBeUndefined();
    expect(entry(item("mosh-robo"), "2026-12-13T10:00", 9)).toBeDefined();
  });
  it("keeps local rounds within the team olympiad and searches by location", () => {
    const team = item("vkoshp");
    expect(match(team, "Барнаул")).toBe(true);
    expect(match(team, "Долгопрудный")).toBe(true);
    expect(catalog.filter((i) => match(i, "РУДН"))).toHaveLength(4);
    expect(team.regions).toHaveLength(23);
    for (const r of team.regions!) {
      expect(new URL(r.url).protocol).toBe("https:");
      if (r.date) expect(Date.parse(r.date)).toBeGreaterThan(0);
    }
    expect(new Set(team.regions!.map((r) => r.name)).size).toBe(team.regions!.length);
    expect(catalog.filter((i) => i.fee).every((i) => i.level === 0)).toBe(true);
    expect(
      catalog.every((i) => !i.resources || i.resources.every((r) => r.url.startsWith("https://") && r.label)),
    ).toBe(true);
    expect(entry(item("future-siberia"), now)).toBeFalsy();
    expect(entry(item("rudn-code"), now, 8)).toBeTruthy();
    expect(matchesGrade(item("rudn-security").grades, 8)).toBe(false);
  });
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
        if (event.entry) expect((event.start ?? event.confirmedOpen ?? "9999") <= event.date).toBe(true);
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
    expect(catalog.filter((i) => entry(i, "2027-06-01T12:00")).map((i) => i.slug)).toEqual(["gorod-robo"]);
    expect(catalog.some((i) => entry(i, "2027-09-01T12:00"))).toBe(false);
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

import sirius from "./sirius.json";

it("matches each school profile and regional group with its own solutions", () => {
  expect(Object.keys(sirius.profiles).sort()).toEqual(
    catalog
      .filter((i) => i.level === null)
      .map((i) => i.slug)
      .sort(),
  );
  expect(new Set(sirius.groups.flat()).size).toBe(84);
  const links = new Set<string>();
  for (const profile of Object.values(sirius.profiles)) {
    expect(profile.dates).toHaveLength(sirius.groups.length);
    for (const row of profile.records) {
      expect(row.pdf).toHaveLength(sirius.groups.length);
      for (const link of row.pdf) {
        expect(new URL(link).hostname).toMatch(/^(uts|lab)\.sirius\.online$/);
        links.add(link);
      }
    }
  }
  expect(links.size).toBe(52);
});

it("only returns open rounds in the requested specialist direction", () => {
  const profile = classify("9 класс, пишу на Python, хочу попробовать машинное обучение, ищу открытый отбор");
  expect(profile.goal).toBe("contest");
  const results = recommend({ ...profile, bands: { "vsosh-ai": 5 } }, now);
  expect(results.map((r) => r.item.slug).sort()).toEqual(["future-tech", "rudn-ml"]);
  expect(recommend(profile, "2027-02-01T10:00")).toEqual([]);
});

import { collections, members } from "./collections";

it("keeps all collection and detail paths distinct and lists eligible profiles", () => {
  const paths = [...collections, ...catalog].map((i) => i.slug);
  expect(new Set(paths).size).toBe(paths.length);
  expect(collections.filter((c) => c.grade)).toHaveLength(11);
  for (const group of collections) {
    const rows = members(group);
    expect(rows.length, group.slug).toBeGreaterThan(0);
    if (group.grade) expect(rows).toEqual(catalog.filter((i) => matchesGrade(i.grades, group.grade!)));
    if (group.slug.startsWith("level-"))
      expect(rows.every((i) => i.level === Number(group.slug.slice(-1)))).toBe(true);
    if (group.slug === "2027")
      expect(rows.every((i) => i.events.some((e) => (e.end || e.date).startsWith("2027")))).toBe(true);
  }
  expect(entry(item("mosh-security"), "2026-12-15T10:00", 8)).toBeTruthy();
  expect(entry(item("mosh-security"), "2026-12-21T10:00", 8)).toBeFalsy();
});

import { findPlaces, localReason, places } from "./geography";

it("maps city searches to regions and distinguishes organisers from rounds", () => {
  expect(new Set(places.map((p) => p.key)).size).toBe(places.length);
  for (const q of ["Татарстан", "казань", "Иннополис", "Казан"]) {
    expect(findPlaces(q).map((p) => p.key)).toContain("Татарстан");
  }
  expect(findPlaces("рубцовск").map((p) => p.name)).toEqual(["Алтайский край"]);
  expect(localReason(item("vkoshp"), "Татарстан")).toBe("Региональный отбор");
  expect(localReason(item("innopolis-open"), "Татарстан")).toBe("Организатор в регионе");
  expect(localReason(item("vsosh"), "Татарстан")).toBe("Школьный этап · Сириус");
  expect(localReason(item("mosh"), "Татарстан")).toBe("");
  expect(localReason(item("kfu"), "Москва")).toBe("");
});

it("separates entry, submission and regional deadlines", () => {
  const [login, end] = item("tiny-python").events;
  expect(finished(login, "2026-12-13T17:30", 300)).toBe(true);
  expect(finished(end, "2026-12-13T17:30", 300)).toBe(false);
  expect(finished(login, "2026-12-13T19:29", 120)).toBe(false);
  expect(finished(login, "2026-12-13T19:30", 120)).toBe(true);
  const today = "2026-12-13T12:00";
  expect(entry(item("penza-scratch"), today)?.date).toBe("2026-12-16");
  expect(entry(item("mars-it"), today)?.date).toBe("2027-01-30");
  for (const slug of ["olimpis", "infoznaika", "balashov-robomaster"]) {
    expect(entry(item(slug), today)).toBeUndefined();
  }
  expect(localReason(item("kurgan-scratch"), "Курганская")).toBe("Организатор в регионе");
  const cup = catalog.filter((i) => i.slug.startsWith("fsp-cup-"));
  expect(cup).toHaveLength(6);
  for (const i of cup) {
    expect(i.eligibility).toBe("16+");
    expect(entry(i, today)).toBeUndefined();
    expect(places.filter((p) => localReason(i, p.key) === "Очный финал")).toHaveLength(1);
  }
});

it("closes registration at the start of January 25 and keeps the earlier Space deadline", () => {
  const robotics = item("yunyi-konstruktor");
  expect(entry(robotics, "2026-12-29T23:59")).toBeDefined();
  expect(entry(robotics, "2026-12-30T00:00")).toBeUndefined();
  expect(entry(robotics, "2027-01-25T00:00")).toBeUndefined();
  const space = item("space-kaliningrad");
  expect(entry(space, "2026-12-13T18:59")).toBeDefined();
  expect(entry(space, "2026-12-13T19:00")).toBeUndefined();
});

it("keeps the Moscow form separate from the first round and respects early closure", () => {
  expect(entry(item("mosh"), "2026-12-30T12:00", 7)?.date).toBe("2027-01-16");
  expect(entry(item("mosh"), "2027-01-16T23:59", 7)).toBeUndefined();
  expect(entry(item("kras-scratch"), "2026-12-14T12:00")).toBeUndefined();
  expect(stages(item("kras-scratch"), "2026-12-14T12:00")[0].date).toBe("2026-12-18");
  expect(entry(item("codeforces"), "2026-12-15T17:29")?.date).toBe("2026-12-15");
  expect(entry(item("codeforces"), "2026-12-15T17:30")?.date).toBe("2026-12-20");
  expect(entry(item("codeforces"), "2026-12-20T17:05")?.date).toBe("2026-12-22");
  expect(entry(item("codeforces"), "2026-12-22T13:59")?.time).toBe("17:30");
  expect(entry(item("codeforces"), "2026-12-22T17:29")?.label).toContain("1142");
  expect(entry(item("codeforces"), "2026-12-22T17:30")?.label).toContain("1143");
  expect(entry(item("codeforces"), "2026-12-24T20:15")?.label).toContain("1144");
  expect(entry(item("codeforces"), "2026-12-26T17:30")?.label).toContain("Good Bye");
  expect(entry(item("codeforces"), "2026-12-29T17:30")).toBeUndefined();
  expect(entry(item("axiom-sort"), "2026-12-23T15:59")).toBeDefined();
  expect(entry(item("axiom-sort"), "2026-12-23T16:00")).toBeUndefined();
  expect(entry(item("biocode-data"), "2026-12-29T23:58")?.date).toBe("2026-12-29");
  expect(entry(item("biocode-data"), "2026-12-29T23:59")).toBeUndefined();
  expect(entry(item("baikal"), "2027-01-20T12:00")).toBeUndefined();
  expect(entry(item("varwin-hack"), "2026-12-25T09:59")).toBeUndefined();
  expect(entry(item("varwin-hack"), "2026-12-25T10:00")?.date).toBe("2027-02-24");
  expect(entry(item("varwin-hack"), "2027-02-24T18:00")).toBeUndefined();
  expect(stages(item("varwin-hack"), "2027-02-24T18:00")[0].time).toBe("23:59");
  expect(entry(item("mosh-security"), "2026-12-25T09:59", 8)).toBeUndefined();
  expect(stages(item("mosh-security"), "2026-12-25T10:00", 8)[0].date).toBe("2027-02-26");
  expect(entry(item("atcoder"), "2026-12-15T13:59")?.date).toBe("2026-12-15");
  expect(entry(item("atcoder"), "2026-12-16T13:59")?.date).toBe("2026-12-16");
  expect(entry(item("atcoder"), "2026-12-16T14:00")?.date).toBe("2026-12-20");
  expect(entry(item("atcoder"), "2026-12-17T13:59")?.label).toContain("0224");
  expect(entry(item("atcoder"), "2026-12-17T14:00")?.date).toBe("2026-12-20");
});
it("respects the revised finals and midnight registration cutoff", () => {
  expect(entry(item("primorsky-hack"), "2026-12-22T23:59")).toBeDefined();
  expect(entry(item("primorsky-hack"), "2026-12-23T00:00")).toBeUndefined();
  for (const slug of ["spbu", "spbu-ai"]) {
    expect(stages(item(slug), "2027-02-01T10:00")[0].label).toContain("12:00");
  }
  for (const slug of ["vysshaya-proba", "vysshaya-proba-dev"]) {
    expect(stages(item(slug), "2027-01-11T23:58")[0].time).toBe("23:59");
    expect(entry(item(slug), "2027-01-11T12:00")).toBeUndefined();
    expect(stages(item(slug), "2027-01-11T23:59")[0].date).toBe(slug === "vysshaya-proba-dev" ? "2027-02-07" : "2027-02-15");
    expect(entry(item(slug), "2027-02-01T10:00")).toBeUndefined();
  }
});
it("applies the new Perm rules and distinguishes the Star track from practice", () => {
  const perm = item("yunye-talanty");
  expect(entry(perm, "2027-03-15T10:00", 4)).toBeUndefined();
  expect(entry(perm, "2027-03-21T23:59", 5)).toBeDefined();
  expect(entry(perm, "2027-03-22T00:00", 5)).toBeUndefined();
  expect(item("zvezda-infosec")).toMatchObject({ number: 25, profile: "техника и технологии", level: 1 });
  expect(entry(item("luxcode"), "2026-12-14T12:00")).toBeUndefined();
  expect(findPlaces("Вятские Поляны").map((p) => p.key)).toContain("Кировская");
  expect(localReason(item("vyatka-scratch"), "Кировская")).toBe("Организатор в регионе");
});

it("keeps invitation-only dates and conflicting deadlines out of open entry", () => {
  expect(matchesGrade(item("mirea").grades, 8)).toBe(false);
  expect(matchesGrade(item("mirea").grades, 9)).toBe(true);
  expect(entry(item("mirea"), "2027-01-31T23:59", 9)).toBeDefined();
  expect(entry(item("mirea"), "2027-02-01T00:00", 9)).toBeUndefined();
  expect(entry(item("robotemka"), "2026-12-15T12:00", 3)).toBeUndefined();
  expect(entry(item("balt-programming"), "2026-12-21T12:00", 10)?.date).toBe("2027-01-10");
  expect(entry(item("ico-icoa"), "2027-07-12T10:00", 10)).toBeUndefined();
  expect(entry(item("tiim"), "2027-01-17T10:00", 10)).toBeUndefined();
});

it("keeps the two HSE paths and the two Tver selection procedures distinct", () => {
  const winter = "2026-12-17T10:00";
  expect(stages(item("hse-fest-school"), "2027-01-12T10:00")[0].date).toBe("2027-01-25");
  expect(entry(item("hse-fest-school"), winter)?.date).toBe("2027-01-11");
  expect(entry(item("hse-fest-school"), "2027-01-12T10:00")?.date).toBe("2027-02-28");
  expect(entry(item("hse-fest-school"), "2027-03-01T10:00")).toBeUndefined();
  expect(entry(item("tver-code"), winter, 5)).toBeDefined();
  expect(entry(item("tver-r2d2"), winter)).toBeUndefined();
  expect(entry(item("tver-r2d2"), "2027-02-01T10:00", 5)).toBeDefined();
  expect(entry(item("tver-r2d2-race"), "2027-04-05T10:00")).toBeUndefined();
});

it("uses Moscow cutoffs for the two RC.CODE deadlines and excludes practice archives", () => {
  for (const [slug, day] of [["rc-code", "15"], ["rc-creaticode", "20"]]) {
    expect(entry(item(slug), "2027-02-28T23:59")).toBeUndefined();
    expect(entry(item(slug), "2027-04-" + day + "T12:59")).toBeDefined();
    expect(entry(item(slug), "2027-04-" + day + "T13:00")).toBeUndefined();
  }
  expect(entry(item("advent-of-code"), "2026-12-17T12:00")).toBeUndefined();
  expect(entry(item("ikcc-game"), "2027-01-02T12:00")).toBeUndefined();
  expect(entry(item("ikcc-game"), "2027-01-03T12:00", 5)).toBeDefined();
});

it("keeps qualified rounds separate from the open January Digital Start call", () => {
  expect(entry(item("kfu"), "2026-12-26T14:00", 10)).toBeUndefined();
  expect(stages(item("kfu"), "2027-01-02T14:00", 10)[0].date).toBe("2027-01-30");
  expect(entry(item("mosh-predprof-it"), "2027-01-09T15:00", 9)).toBeUndefined();
  expect(entry(item("digital-start"), "2026-12-17T12:00", 1)?.date).toBe("2027-01-10");
  expect(entry(item("digital-start"), "2027-01-11T00:00")).toBeUndefined();
});

it("separates finalist preparation and upcoming rounds from open entries", () => {
  expect(stages(item("vuzakadem"), "2026-12-18T10:00")[0].date).toBe("2026-12-25");
  expect(entry(item("vuzakadem"), "2026-12-26T10:00")).toBeUndefined();
  expect(entry(item("atcoder"), "2026-12-18T13:59")?.label).toContain("0225");
  expect(entry(item("atcoder"), "2026-12-18T14:00")?.date).toBe("2026-12-20");
  expect(entry(item("codeforces"), "2026-12-31T12:00")?.date).toBe("2027-01-05");
  expect(entry(item("codeforces"), "2027-01-05T17:30")).toBeUndefined();
  expect(stages(item("codeforces"), "2027-01-08T12:00")[0].date).toBe("2027-01-12");
});

it("keeps appeals and qualified practice out of open entry", () => {
  expect(entry(item("put-v-it"), "2026-12-20T11:00", 10)).toBeUndefined();
  expect(entry(item("put-v-it"), "2026-12-24T15:00", 6)).toBeUndefined();
  expect(stages(item("put-v-it"), "2026-12-24T18:59", 6)[0].date).toBe("2026-12-24");
  expect(stages(item("put-v-it"), "2026-12-24T19:00", 10)[0].date).toBe("2026-12-25");
  expect(stages(item("biocode-data"), "2026-12-29T23:58", 8)[0].end).toBe("2026-12-29");
  expect(stages(item("biocode-data"), "2026-12-29T23:59", 8)).toHaveLength(0);
  expect(stages(item("put-v-it"), "2026-12-19T11:00", 10)[0].label).toContain("апелляций");
  expect(entry(item("mosh-predprof-it"), "2026-12-19T11:00", 9)).toBeUndefined();
  expect(entry(item("atcoder"), "2026-12-21T13:59")?.label).toContain("0226");
  expect(entry(item("atcoder"), "2026-12-21T14:00")?.date).toBe("2026-12-26");
  expect(entry(item("atcoder"), "2026-12-22T13:59")?.label).toContain("0227");
  expect(entry(item("atcoder"), "2026-12-22T14:00")?.date).toBe("2026-12-26");
  expect(entry(item("atcoder"), "2026-12-23T13:59")?.label).toContain("0228");
  expect(entry(item("atcoder"), "2026-12-23T14:00")?.date).toBe("2026-12-26");
  expect(entry(item("atcoder"), "2026-12-24T13:59")?.label).toContain("0229");
  expect(entry(item("atcoder"), "2026-12-24T14:00")?.date).toBe("2026-12-26");
  expect(entry(item("atcoder"), "2026-12-25T13:59")?.label).toContain("0230");
  expect(entry(item("atcoder"), "2026-12-25T14:00")?.date).toBe("2026-12-26");
  expect(entry(item("atcoder"), "2027-01-02T15:00")?.label).toContain("0236");
  expect(entry(item("atcoder"), "2027-01-04T13:59")?.label).toContain("0236");
  expect(entry(item("atcoder"), "2027-01-04T14:00")?.date).toBe("2027-01-09");
  expect(entry(item("atcoder"), "2027-01-11T06:59")?.label).toContain("AAL Contest 002");
  expect(entry(item("atcoder"), "2027-01-11T07:00")).toBeUndefined();
});

it("selects the Bauman informatics final by grade", () => {
  const contest = item("shag-v-budushchee");
  expect(stages(contest, "2027-03-01T10:00", 10).map(e => e.date)).toEqual(["2027-03-07"]);
  expect(stages(contest, "2027-03-01T10:00", 11).map(e => e.date)).toEqual(["2027-03-08"]);
  expect(entry(contest, "2027-01-20T10:00", 11)).toBeUndefined();
});

describe("Дополнительные соревнования сезона 2026/27", () => {
  it("не открывает прошедшие отборы и неподтверждённые формы", () => {
    for (const slug of ["cybernsk", "robocity-scratch", "neti-first-it", "nto-urban"]) {
      expect(entry(item(slug), "2026-12-19T13:00")).toBeUndefined();
    }
  });

  it("различает сроки приёма проектов и публикации результатов", () => {
    for (const [slug, day] of [["interclover-ai", "10"], ["it-project-awards", "15"]]) {
      expect(item(slug).fee).toContain("400 ₽");
      expect(entry(item(slug), "2026-12-19T13:00", 9)?.date).toBe("2027-01-" + day);
      expect(entry(item(slug), "2027-01-16T13:00")).toBeUndefined();
    }
  });

  it("связывает разные задания НТО с одной строкой перечня", () => {
    for (const slug of ["nto-satellite", "nto-aerospace"]) {
      expect(item(slug)).toMatchObject({ number: 3, level: 3, profile: "спутниковые и аэрокосмические системы" });
    }
  });
});

it("keeps the IIOT invitation-only final out of open registration", () => {
  const contest = item("iiot");
  expect(contest.team).toBe(true);
  expect(stages(contest, "2026-12-26T12:00", 9)[0].date).toBe("2027-05-28");
  expect(entry(contest, "2027-05-28T12:00", 9)).toBeUndefined();
  expect(stages(item("codechef"), "2026-12-28T16:30")[0].label).toContain("035");
  expect(stages(item("codechef"), "2026-12-28T19:30")[0].date).toBe("2026-12-30");
});

it("keeps Mission finalist registration out of open entry", () => {
  const contest = item("mission");
  for (const date of ["2026-12-23", "2026-12-27", "2027-01-11", "2027-01-25"]) {
    expect(entry(contest, date + "T09:00", 10)).toBeUndefined();
  }
  expect(stages(contest, "2027-01-11T23:59", 10)[0].end).toBe("2027-01-11");
  expect(stages(contest, "2027-01-12T00:00", 10)[0].date).toBe("2027-01-25");
});

it("shows the extended local Inginirium deadline and keeps NTO finalist forms private", () => {
  const local = item("inginirium-programming");
  expect(entry(local, "2026-12-27T09:00", 5)?.date).toBe("2026-12-29");
  expect(entry(local, "2026-12-30T09:00", 5)).toBeUndefined();
  expect(entry(local, "2026-12-27T09:00", 9)).toBeUndefined();
  for (const profile of catalog.filter(i => i.slug.startsWith("nto-") && i.slug !== "nto-junior")) {
    expect(profile.steps).toContain("до 10 января");
    expect(entry(profile, "2026-12-27T09:00")).toBeUndefined();
  }
  expect(item("nto-junior").steps).not.toContain("анкету финалиста");
});

it("keeps RITM registration separate from its disputed first round and restricted final", () => {
  const ritm = item("ritm-miet");
  expect(entry(ritm, "2026-12-28T12:00", 10)).toBeUndefined();
  expect(entry(ritm, "2027-01-19T12:00", 9)).toBeUndefined();
  expect(entry(ritm, "2027-01-19T12:00", 11)?.date).toBe("2027-03-28");
  expect(entry(ritm, "2027-04-12T12:00", 10)).toBeUndefined();
  expect(ritm.note).toMatch(/24 января.*25 января/);
});

it("switches between both AtCoder rounds on January 9 in Moscow time", () => {
  const contest = item("atcoder");
  expect(entry(contest, "2027-01-09T08:59")?.label).toContain("Heuristic Contest 077");
  expect(entry(contest, "2027-01-09T09:01")?.label).toContain("Beginner Contest 492");
});

it("keeps January discounts separate from February registrations and the Bloxels final", () => {
  for (const [slug, fee, deadline] of [["compedu", "40 ₽", "2027-02-23"], ["intolimp", "60 ₽", "2027-02-24"]]) {
    const contest = item(slug);
    expect(contest.fee).toContain(fee + " до 25 января");
    expect(stages(contest, "2026-12-29T10:00")[0].date).toBe("2027-01-25");
    expect(entry(contest, "2027-01-26T10:00")?.date).toBe(deadline);
  }
  expect(stages(item("bloxels"), "2026-12-29T10:00")[0].date).toBe("2027-01-29");
  expect(entry(item("bloxels"), "2026-12-29T10:00")).toBeUndefined();
});

it("opens Rosatom's second online round without opening its final", () => {
  const contest = item("rosatom");
  expect(entry(contest, "2026-12-27T23:59", 10)).toBeUndefined();
  expect(entry(contest, "2026-12-29T10:00", 10)?.date).toBe("2027-01-13");
  expect(entry(contest, "2027-01-13T23:58", 9)).toBeDefined();
  expect(entry(contest, "2027-01-13T23:59", 9)).toBeUndefined();
});

it("keeps the Zero Robotics archive available without recommending it to Russian teams", () => {
  const contest = item("zero-robotics");
  const now = "2026-12-29T12:00";
  expect(entry(contest, now, 10)).toBeUndefined();
  expect(recommend(classify("10 класс, хочу попробовать робототехнику"), now, [contest])).toEqual([]);
  expect(contest.archive).toContain("zerorobotics.mit.edu");
});

it("keeps portal deadlines visible during downtime without offering unavailable forms", () => {
  for (const slug of ["technomix", "fml30-polygon", "yunyi-konstruktor"]) {
    expect(entry(item(slug), "2026-12-29T12:00")).toBeDefined();
    expect(entry(item(slug), "2026-12-30T12:00")).toBeUndefined();
    expect(stages(item(slug), "2026-12-30T12:00").length).toBeGreaterThan(0);
  }
  for (const slug of ["spbu", "spbu-ai"]) {
    expect(entry(item(slug), "2026-12-30T12:00")).toBeUndefined();
    expect(item(slug).steps).toContain("пять рабочих дней");
  }
});
