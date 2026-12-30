import { difficulty } from "./difficulty";
import data from "./data.json";

export const checked = "2026-12-30";
export const season = "2026/27";
export const registry = "https://sutd.ru/upload/2026/prikaz-31-08-2026-N521.pdf";
export const experience = { start: "Начинаю", basic: "Знаю основы", advanced: "Решаю сложные задачи" };
export const goals = {
  practice: "Попробовать силы",
  contest: "Участвовать сейчас",
  admission: "Поступление в вуз",
};
export const topics = {
  logic: "Логика",
  coding: "Алгоритмы",
  development: "Разработка",
  security: "Компьютерная безопасность",
};
export const directions = {
  ...topics,
  ai: "ИИ и анализ данных",
  robotics: "Робототехника",
  engineering: "Инженерия",
};
export type Direction = keyof typeof directions;
export const area = (item: Olympiad): Direction => item.direction || item.topic;
export const skills = { start: "Для начинающих", basic: "Базовый уровень", advanced: "Продвинутый уровень" };
export const records = {
  first: "Первый старт",
  participant: "Есть опыт участия",
  qualified: "Уже проходил отбор",
};
export type Profile = {
  bands?: Record<string, number>;
  direction?: Direction;
  team?: boolean;
  grade: number;
  record: keyof typeof records | "unknown";
  experience: keyof typeof experience | "unknown";
  goal: keyof typeof goals | "unknown";
  topic: keyof typeof topics | "unknown";
};
export type Stage = {
  date: string;
  label: string;
  grades?: number[];
  entry?: boolean;
  start?: string;
  startTime?: string; // Moscow time on the opening day
  /** Registration observed open, but the organizer gives no opening date. */
  confirmedOpen?: string;
  end?: string;
  time?: string;
  localEast?: boolean;
  offsetMinutes?: number;
};
export type Olympiad = {
  slug: string;
  name: string;
  organizer: string;
  grades: number[];
  level: number | null;
  number?: number;
  profile?: string;
  topic: keyof typeof topics;
  direction?: Direction;
  team?: boolean;
  skill: keyof typeof experience;
  format: string;
  aliases?: string;
  info: string;
  steps: string;
  practice: string;
  note?: string;
  fee?: string;
  eligibility?: string;
  unavailableInRussia?: boolean;
  portal?: "robofinist";
  updated?: string;
  region?: string;
  hackathon?: boolean;
  resources?: { label: string; url: string }[];
  regions?: { name: string; date: string; url: string; note: string; aliases?: string }[];
  events: Stage[];
  site: string;
  calendar?: string;
  sample?: string;
  archive: string;
  register?: string;
  extra?: string;
};
export const catalog = data as Olympiad[];
export const pathFor = (item: Olympiad) => "/olympiads/" + item.slug;
export const gradeLabel = ([a, b]: number[]) => (a === b ? a + " класс" : a + "–" + b + " классы");
export const category = (level: number | null) =>
  level === null ? "ВсОШ" : level ? "Перечневая" : "Для практики";
export const rank = (level: number | null) =>
  level
    ? "В перечне, " + ["", "I", "II", "III"][level] + " уровень"
    : level === null
      ? "ВсОШ, вне перечня"
      : "Вне перечня";
export const matchesGrade = ([a, b]: number[], grade: number) => !grade || (a <= grade && grade <= b);
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[^а-яa-z0-9]/g, "");
export function match(item: Olympiad, query: string) {
  if (!query.trim()) return true;
  const haystack = normalize(
    [
      item.name,
      item.organizer,
      item.aliases,
      item.region,
      item.hackathon && "хакатон",
      item.profile,
      directions[area(item)],
      item.team && "командная",
    ].join(" "),
  );
  const places = item.regions?.flatMap((r) =>
    (r.name + " " + r.note + " " + (r.aliases || "")).split(/\s+/).map(normalize),
  );
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => {
      const term = normalize(word);
      return haystack.includes(term) || !!places?.some((part) => part.startsWith(term));
    });
}

// Moscow has a fixed UTC+3 offset throughout the season. ISO strings sort chronologically.
export const moscow = (now = Date.now()) => new Date(now + 3 * 3600000).toISOString().slice(0, 16);
export const humanDate = (date: string, year = false) =>
  new Date(date + "T00:00:00Z").toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: year ? "numeric" : undefined,
    timeZone: "UTC",
  });
export function when(stage: Stage) {
  return humanDate(stage.date) + (stage.end ? " — " + humanDate(stage.end) : "");
}
// Some contests close at local time east of Moscow, and at Moscow time elsewhere.
export function finished(stage: Stage, now: string, offsetMinutes = stage.offsetMinutes ?? 180) {
  const lastDay = stage.end || stage.date;
  if (stage.localEast && stage.time) {
    const instant = Date.parse(now + "+03:00");
    return moscow(instant + Math.max(0, offsetMinutes - 180) * 60000) >= lastDay + "T" + stage.time;
  }
  return stage.time ? now >= lastDay + "T" + stage.time : now.slice(0, 10) > lastDay;
}
export function stages(item: Olympiad, now: string, grade = 0) {
  return item.events.filter((e) => !finished(e, now) && matchesGrade(e.grades || item.grades, grade));
}
// Remove this pause once the organizer restores event pages and forms.
// The organizer has not announced a reopening date. Keep the original URLs for monitoring.
const roboFinistPause = "2026-12-30";
export function portalPaused(item: Olympiad, now: string) {
  return item.portal === "robofinist" && now >= roboFinistPause;
}

export function linkPaused(url: string, now: string) {
  return now >= roboFinistPause && (url.startsWith("https://robofinist.ru/") || url.startsWith("https://cdn.robofinist.ru/"));
}

export function entry(item: Olympiad, now: string, grade = 0) {
  if (item.unavailableInRussia || portalPaused(item, now)) return undefined;
  return stages(item, now, grade).find((e) => {
    const day = e.start ?? e.confirmedOpen ?? "9999";
    return e.entry && now >= (e.startTime ? day + "T" + e.startTime : day);
  });
}
export function compare(now: string, grade: number) {
  const order = (i: Olympiad) => {
    const open = entry(i, now, grade);
    return open ? "0" + open.date : "1" + (stages(i, now, grade)[0]?.date || "9999");
  };
  return (a: Olympiad, b: Olympiad) => order(a).localeCompare(order(b)) || a.name.localeCompare(b.name, "ru");
}
// An explicit request for open registration takes priority over a broader practice goal.
export function wantsOpenEntry(text: string) {
  const query = text.toLowerCase().replaceAll("ё", "е").replace(/\s+/g, " ");
  return (
    /открыт[а-я]* (?:сейчас |еще )?(?:отбор|регистрац|набор|прием заявок)/.test(query) ||
    /(?:регистрац[а-я]*|набор|отбор) (?:сейчас |еще )?открыт/.test(query) ||
    /(?:куда|где) (?:я |еще |сейчас |можно |могу )*успе/.test(query) ||
    /(?:сейчас|еще) (?:можно )?(?:записаться|зарегистрироваться|подать заявку|участвовать)/.test(query)
  );
}

export function classify(input: string): Profile {
  const t = input.toLowerCase().replaceAll("ё", "е");
  const written = [
    "перв",
    "втор",
    "треть",
    "четверт",
    "пят",
    "шест",
    "седьм",
    "восьм",
    "девят",
    "десят",
    "одиннадцат",
  ];
  const word = t.match(/([а-я]+)\s+класс/)?.[1];
  const grade = Number(
    t.match(
      /(?:^|[^0-9])(1[01]|[1-9])(?:[- ]?(?:й|м|ом|го|ый))?\s*кл(?:асс[еау]?|\.|(?=\s|[,!?:;…]|$))/,
    )?.[1] ||
      t.match(/класс\s*[:—-]?\s*(1[01]|[1-9])(?!\d)/)?.[1] ||
      written.findIndex((stem) => word?.startsWith(stem)) + 1,
  );
  const skillsText = t.replace(/не (?:знаю|умею|решаю|изучал[аи]?) [^.,;]+/g, "");
  return {
    grade,
    direction: /робот|робототех/.test(t)
      ? "robotics"
      : /(?:^|[^а-я])ии(?:[^а-я]|$)|искусственн.{0,5}интеллект|машинн.{0,5}обучен|нейросет|анализ данных|\bml\b/.test(
            t,
          )
        ? "ai"
        : undefined,
    team: /команд|втроем/.test(t) || undefined,
    record: /не участв|впервые|перв[а-я]+ (раз|старт|олимпиад)/.test(t)
      ? "first"
      : /не прош|не проход/.test(t)
        ? "participant"
        : /прош[её]?л[а]? (?:в |на )?(?:(?:школьный|первый) )?(?:отбор|финал|регион|муниц)|прошла отбор|проходил[а]? (?:в |на )?(?:(?:школьный|первый) )?(?:отбор|финал|регион|муниц)|призер|дипломант/.test(
              t,
            )
          ? "qualified"
          : /участвовал|выступал|писал[а]? (?:всош|олимпиад)/.test(t)
            ? "participant"
            : "unknown",
    experience: /с нуля|начинаю|начинающ|нович|scratch|скретч/.test(t)
      ? "start"
      : /граф|динамич|региональн|продвинут|сегмент|деревь/.test(skillsText)
        ? "advanced"
        : /цикл|массив|основ|python|питон|c\+\+|пишу/.test(skillsText)
          ? "basic"
          : /без опыта|не (умею|знаю)/.test(t)
            ? "start"
            : "unknown",
    goal: /бви|поступ|вуз|льгот|перечнев/.test(t)
      ? "admission"
      : wantsOpenEntry(t) || /успе|сейчас|запис|ближайш/.test(t)
        ? "contest"
        : /попроб|тренир|начать/.test(t)
          ? "practice"
          : "unknown",
    topic: /защит|безопасност|крипт/.test(t)
      ? "security"
      : /scratch|скретч|приложен|разработ/.test(t)
        ? "development"
        : /логик|без кода/.test(t)
          ? "logic"
          : /алгоритм|граф|программ|питон|python/.test(t)
            ? "coding"
            : "unknown",
  };
}
// Broad scenario estimates only. No population data or inference from RSOSH level.
export function forecast(item: Olympiad, profile: Profile) {
  if (item.level === 0 || profile.experience === "unknown" || profile.record === "unknown") return null;
  const levels = Object.keys(experience);
  const gap = levels.indexOf(profile.experience) - levels.indexOf(difficulty(item, profile.grade).skill);
  const past = { first: -1, participant: 0, qualified: 1 }[profile.record];
  const modelBand = profile.bands?.[item.slug];
  if (profile.bands && !modelBand) return null;
  const band = modelBand ? modelBand - 1 : Math.max(0, Math.min(4, 2 + gap + past));
  return ["5–25%", "15–40%", "30–60%", "45–75%", "60–85%"][band];
}
// Keep a single bounded Gateway request, even as the directory grows.
export function candidatesFor(profile: Profile, now: string) {
  const relevant = (i: Olympiad) =>
    Number(area(i) === (profile.direction || profile.topic)) * 4 +
    Number(!!profile.team && !!i.team) * 4 +
    Number(!!entry(i, now, profile.grade)) * 2 +
    Number(!i.team);
  return catalog
    .filter((i) => !i.unavailableInRussia && i.level !== 0 && matchesGrade(i.grades, profile.grade))
    .sort((a, b) => relevant(b) - relevant(a))
    .slice(0, 20);
}
export function recommend(profile: Profile, now: string, items = catalog) {
  const { grade, experience: exp, goal, topic } = profile;
  if (!grade) return [];
  const levels = Object.keys(experience);
  const score = (i: Olympiad) => {
    const gap =
      exp === "unknown" ? 0 : Math.abs(levels.indexOf(exp) - levels.indexOf(difficulty(i, grade).skill));
    return (
      (profile.bands?.[i.slug] || 0) +
      (entry(i, now, grade) ? 5 : 0) +
      (area(i) === (profile.direction || topic) ? 12 : 0) +
      (profile.team && i.team ? 12 : 0) -
      (!profile.team && i.team ? 2 : 0) -
      (i.fee ? 4 : 0) -
      gap * 4 +
      (goal === "practice" && i.level === 0 ? 3 : 0)
    );
  };
  // An open form can outlast the first qualifying round.
  const nextDate = (i: Olympiad) => stages(i, now, grade)[0]?.date || "9999";
  return items
    .filter(
      (i) =>
        !i.unavailableInRussia && !i.region && matchesGrade(i.grades, grade) &&
        (goal !== "admission" || i.level !== 0) &&
        (goal !== "contest" || !profile.direction || area(i) === profile.direction) &&
        (goal !== "contest" || entry(i, now, grade)),
    )
    .sort((a, b) => score(b) - score(a) ||
      (goal === "contest" ? nextDate(a).localeCompare(nextDate(b)) : 0) ||
      compare(now, grade)(a, b))
    .slice(0, 3)
    .map((item) => {
      const open = entry(item, now, grade);
      const next = stages(item, now, grade)[0];
      const skill = difficulty(item, grade).skill;
      return {
        item,
        chance: forecast(item, profile),
        reason: [
          skill === exp ? "Подходит по опыту" : skills[skill],
          area(item) === "ai" ? directions.ai : directions[area(item)].toLowerCase(),
          "сложность — " + difficulty(item, grade).title.toLowerCase(),
          goal === "admission" ? rank(item.level) : null,
        ]
          .filter(Boolean)
          .join(", "),
        status: open
          ? (next && next.date < open.date ? next.label + " — " + when(next) + ". " : "") +
            open.label + " — " + when(open)
          : "Для тренировки по архиву",
      };
    });
}
