"use client";
import { localReason, locations, findPlaces } from "./geography";
import PlacePicker from "./PlacePicker";
import { collections } from "./collections";
import { useState, useEffect } from "react";
import {
  Bookmark,
  CalendarDays,
  ArrowUpRight,
  ArrowRight,
  List,
  Search,
  GraduationCap,
  MapPin,
  Monitor,
  Layers3,
  Check,
  ChartNoAxesColumn,
  ChevronRight,
  Clock3,
  SlidersHorizontal,
} from "lucide-react";
import {
  catalog as sourceCatalog,
  area,
  directions,
  category,
  compare,
  entry,
  portalPaused,
  gradeLabel,
  match,
  matchesGrade,
  moscow,
  pathFor,
  rank,
  season,
  stages,
  when,
  type Olympiad,
} from "./catalog";
import school from "../children/school/school.module.css";
import { difficulty } from "./difficulty";
import Picker, { grades } from "./Picker";
import Filter from "./Filter";
import { Logo } from "./Logo";
import { useBookmarks } from "./useBookmarks";
import { years, seasonLabel, pastEvents } from "./seasons";
import s from "./olympiads.module.css";

const empty = {
  q: "",
  region: "",
  direction: "",
  grade: "",
  skill: "",
  type: "",
  level: "",
  format: "",
  open: "",
  view: "",
  year: "",
  period: "",
};
const choices = {
  region: locations,
  direction: { "": "Направление", ...directions, team: "Командные", hackathons: "Хакатоны и проекты" },
  grade: { "": "Все классы", ...Object.fromEntries(grades.map((g) => [g, g + " класс"])) },
  skill: { "": "Сложность", start: "Начальная", basic: "Средняя", advanced: "Высокая" },
  type: { "": "Все типы", ВсОШ: "ВсОШ", Перечневая: "Перечневая", "Для практики": "Для практики" },
  level: { "": "Уровень РСОШ", "1": "I уровень", "2": "II уровень", "3": "III уровень" },
  format: { "": "Формат", online: "Онлайн", hybrid: "Онлайн → очно", offline: "Очно" },
  view: { "": "Все", dates: "Календарь", saved: "Избранное" },
  year: { "": season, ...Object.fromEntries(years.map((y) => [y, seasonLabel(y)])) },
  period: { "": "Ближайшие", all: "Весь сезон" },
  open: { "": "", "1": "1" },
};
const modes = [
  ["", "Все олимпиады", List],
  ["dates", "Календарь", CalendarDays],
  ["saved", "Избранное", Bookmark],
] as const;
const format = (i: Olympiad) =>
  i.format === "Формат уточняется" ? "unknown" :
  i.format.includes("→") ? "hybrid" : i.format.startsWith("Онлайн") ? "online" : "offline";
function count(n: number) {
  return (
    n +
    " " +
    (n % 100 >= 11 && n % 100 <= 14
      ? "профилей"
      : n % 10 === 1
        ? "профиль"
        : [2, 3, 4].includes(n % 10)
          ? "профиля"
          : "профилей")
  );
}

function Card({
  item,
  reason,
  grade,
  now,
  saved,
  toggle,
  disabled,
}: {
  reason?: string;
  item: Olympiad;
  grade: number;
  now: string;
  saved: boolean;
  toggle: () => void;
  disabled: boolean;
}) {
  const open = entry(item, now, grade);
  const event = open || stages(item, now, grade)[0];
  const Mode = format(item) === "unknown" ? Clock3 : format(item) === "offline" ? MapPin : Monitor;
  return (
    <article className={s.card}>
      <div className={s.identity}>
        <Logo slug={item.slug} />
        <h2>
          <a href={pathFor(item)}>{item.name}</a>
        </h2>
        <button
          disabled={disabled}
          aria-pressed={saved}
          aria-label={(saved ? "Убрать из избранного " : "В избранное ") + item.name}
          onClick={toggle}
        >
          <Bookmark size={23} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className={s.badges}>
        <span>
          <GraduationCap />
          {item.eligibility || gradeLabel(item.grades)}
        </span>
        <span>
          <Layers3 />
          {rank(item.level)}
        </span>
        {reason && !item.region && (
          <span>
            <MapPin />
            {reason}
          </span>
        )}
        {item.region && (
          <span>
            <MapPin />
            {item.region.length > 70 ? "Ограничения по регионам" : item.region}
          </span>
        )}
        {item.fee && <span className={s.fee}>Взнос {item.fee}</span>}
      </div>
      <div className={s.meta}>
        <span>
          <ChartNoAxesColumn />
          Сложность — {difficulty(item, grade).title.toLowerCase()}
        </span>
        <span data-format={format(item)}>
          <Mode />
          {item.format}
        </span>
      </div>
      <div className={s.event} data-open={!!open}>
        <CalendarDays size={20} />
        {event ? (
          <span>
            <b>
              {when(event)}
              {event.time && !event.label.includes("мск") && ", до " + event.time + " мск"}
            </b>
            {" — " + event.label.toLowerCase()}
            {portalPaused(item, now) && " · Портал временно недоступен"}
            {event.grades && " (" + gradeLabel(event.grades) + ")"}
          </span>
        ) : item.events.length ? (
          "Завершённые этапы и задания"
        ) : (
          "Ждём расписание"
        )}
      </div>
      <a className={s.more} href={pathFor(item)}>
        Этапы и задания <ArrowRight size={19} />
      </a>
    </article>
  );
}

// Keep the server snapshot for hydration. Then use the viewer’s zone for timed local rounds.
function useLocalCatalog() {
  const [items, setItems] = useState(sourceCatalog);
  useEffect(() => {
    const offsetMinutes = -new Date().getTimezoneOffset();
    if (offsetMinutes <= 180) return;
    setItems(sourceCatalog.map((item) => item.events.some((e) => e.localEast)
      ? { ...item, events: item.events.map((e) => e.localEast ? { ...e, offsetMinutes } : e) }
      : item));
  }, []);
  return items;
}

export default function Directory({ initial, useGateway }: { initial: string; useGateway: boolean }) {
  const catalog = useLocalCatalog();
  const [now, setNow] = useState(initial);
  const [expanded, expand] = useState(false);
  const [f, set] = useState(empty);
  const bookmarks = useBookmarks();
  const { marks } = bookmarks;
  useEffect(() => {
    function read() {
      const p = new URLSearchParams(location.search);
      const next = { ...empty, q: p.get("q") || "" };
      for (const [k, options] of Object.entries(choices)) {
        const v = p.get(k) || "";
        if (Object.hasOwn(options, v)) next[k] = v;
      }
      if (next.year) next.open = "";
      set(next);
      setNow(moscow());
    }
    read();
    const id = setInterval(() => setNow(moscow()), 30000);
    window.addEventListener("pageshow", read);
    window.addEventListener("popstate", read);
    return () => {
      clearInterval(id);
      window.removeEventListener("pageshow", read);
      window.removeEventListener("popstate", read);
    };
  }, []);
  function update(patch: Partial<typeof empty>) {
    const value = { ...f, ...patch };
    if (value.view !== "dates") {
      value.year = "";
      value.period = "";
    }
    if (value.year || value.period) value.open = "";
    set(value);
    const url = new URL(location.href);
    for (const [name, v] of Object.entries(value))
      v ? url.searchParams.set(name, v) : url.searchParams.delete(name);
    history.replaceState(history.state, "", url);
  }
  const extraCount = [f.skill, f.format, f.type, f.level].filter(Boolean).length;
  const grade = Number(f.grade);
  const dates = f.view === "dates";
  const archive = dates && !!f.year;
  const related = f.q.trim().length >= 3 ? findPlaces(f.q) : [];
  const filtered = catalog
    .filter(
      (i) =>
        matchesGrade(i.grades, grade) &&
        (!f.direction ||
          (f.direction === "team"
            ? i.team
            : f.direction === "hackathons"
              ? collections.find((c) => c.slug === "hackathons")!.includes(i)
              : area(i) === f.direction)) &&
        (!f.skill || difficulty(i, grade).skill === f.skill) &&
        (!f.format || format(i) === f.format || (f.format === "offline" && i.format === "Онлайн или очно")) &&
        (!f.type || category(i.level) === f.type) &&
        (!f.level || String(i.level) === f.level) &&
        (f.view !== "saved" || marks.includes(i.slug)) &&
        (!f.region || localReason(i, f.region)) &&
        (match(i, f.q) || related.some((p) => localReason(i, p.key))),
    )
    .sort(compare(now, grade));
  const available = filtered.filter((i) => entry(i, now, grade));
  const rows = f.open ? available : filtered;
  const events = archive
    ? pastEvents(f.year, rows, grade)
    : rows
        .flatMap((item) =>
          (f.period
            ? item.events.filter((e) => matchesGrade(e.grades || item.grades, grade))
            : stages(item, now, grade)
          )
            .filter((e) => !f.open || e === entry(item, now, grade))
            .map((e) => ({ item, e, source: "" })),
        )
        .sort((a, b) => a.e.date.localeCompare(b.e.date));
  const reset = Object.keys(f).some((k) => !["view", "year", "period"].includes(k) && f[k]);
  return (
    <section id="catalog" className={school.container + " " + s.catalog}>
      <header className={s.head}>
        <div>
          <div className={s.crumb}>
            <a href="/children">Для детей</a>
            <ChevronRight size={15} />
            Каталог олимпиад<span>{season}</span>
          </div>
          <h1>Олимпиады по информатике</h1>
          <a className={s.browse} href="#collections">
            Подборки по классам и направлениям
          </a>
        </div>
        <Picker items={catalog} key={grade} grade={grade} now={now} useGateway={useGateway} />
      </header>
      <div className={s.tabs}>
        {modes.map(([v, label, Icon]) => (
          <button key={v} aria-pressed={f.view === v} onClick={() => update({ view: v })}>
            <Icon size={19} />
            <span>
              {v === "" ? (
                <>
                  <span className={s.short}>Все</span>
                  <span className={s.long}>{label}</span>
                </>
              ) : (
                label
              )}
            </span>
            {v !== "dates" && <small>{v === "saved" ? marks.length : catalog.length}</small>}
          </button>
        ))}
      </div>
      <div className={s.filters}>
        <label>
          <Search size={20} />
          <input
            aria-label="Поиск олимпиад"
            type="search"
            placeholder="Название или вуз"
            value={f.q}
            onChange={(e) => update({ q: e.target.value })}
          />
        </label>
        <Filter
          name="Класс"
          value={f.grade}
          choices={choices.grade}
          onChange={(grade) => update({ grade })}
        />
        <button
          className={s.expand + " " + s.filter}
          aria-controls="extra-filters"
          aria-expanded={expanded}
          onClick={() => expand(!expanded)}
        >
          <SlidersHorizontal size={17} />
          Фильтры{extraCount > 0 && " (" + extraCount + ")"}
        </button>
        <div className={s.extra} id="extra-filters" data-open={expanded}>
          <Filter
            name="Сложность"
            value={f.skill}
            choices={choices.skill}
            onChange={(skill) => update({ skill })}
          />
          <Filter
            name="Формат"
            value={f.format}
            choices={choices.format}
            onChange={(format) => update({ format })}
          />
          <Filter
            name="Тип олимпиады"
            value={f.type}
            choices={choices.type}
            onChange={(type) => update({ type, level: "" })}
          />
          <Filter
            name="Уровень РСОШ"
            value={f.level}
            choices={choices.level}
            onChange={(level) => update({ level, type: level ? "Перечневая" : "" })}
          />
        </div>
      </div>
      <div className={s.controls}>
        <div className={s.direction}>
          <Filter
            name="Направление"
            value={f.direction}
            choices={choices.direction}
            onChange={(direction) => update({ direction })}
          />
        </div>
        <PlacePicker value={f.region} onChange={(region) => update({ region })} />
        {dates && (
          <>
            <Filter
              name="Учебный год"
              value={f.year}
              choices={choices.year}
              onChange={(year) => update({ year, period: "", open: "" })}
            />
            {!archive && (
              <Filter
                name="Период"
                value={f.period}
                choices={choices.period}
                onChange={(period) => update({ period })}
              />
            )}
          </>
        )}
        {!archive && (
          <button
            className={s.quick}
            aria-pressed={!!f.open}
            onClick={() => update({ open: f.open ? "" : "1", period: "" })}
          >
            {f.open ? <Check /> : <Clock3 />}Можно участвовать сейчас <b>{available.length}</b>
          </button>
        )}
        {!dates && f.view === "" && !f.level && (!f.type || f.type === "Перечневая") && (
          <button
            className={s.listed}
            aria-pressed={!!f.type}
            onClick={() => update({ type: f.type ? "" : "Перечневая" })}
          >
            <Layers3 size={17} />В перечне <b>{rows.filter((i) => i.level).length}</b>
          </button>
        )}
        {reset && (
          <button
            className={s.reset}
            onClick={() => update({ ...empty, view: f.view, year: f.year, period: f.period })}
          >
            Сбросить фильтры
          </button>
        )}
        <span aria-live="polite">{dates ? "Событий — " + events.length : count(rows.length)}</span>
      </div>
      {archive && (
        <div className={s.note}>
          <span>
            Архив за {seasonLabel(f.year)} учебный год по данным{" "}
            <a href="https://olimpiada.ru/">Олимпиада.ру</a>. Фильтры по уровню и формату относятся к текущему
            сезону
          </span>
        </div>
      )}
      {f.region && (
        <p className={s.localNote}>
          {locations[f.region]} · Отборы, школьный этап и местные организаторы. Место финала уточняйте в
          условиях тура. <a href="/olympiads/online">Все онлайн-олимпиады</a>
        </p>
      )}
      {(f.view === "saved" || bookmarks.state === "error" || bookmarks.failed) && (
        <div className={s.note} role="status">
          {bookmarks.failed && "Не удалось сохранить изменение. "}
          {bookmarks.message}
          {bookmarks.state === "error" && <button onClick={bookmarks.sync}>Повторить</button>}
          {["guest", "unverified"].includes(bookmarks.state) && (
            <a href="https://app.innoprog.ru/" target="_blank" rel="noopener noreferrer">
              Войти через Платформу <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      )}
      {(dates ? !events.length : !rows.length) ? (
        <div className={s.empty}>
          <p>
            {f.view === "saved" && !marks.length
              ? "Нажмите на закладку в карточке, чтобы сохранить олимпиаду"
              : dates
                ? "Событий с такими условиями нет"
                : "По этим условиям ничего не нашлось"}
          </p>
          <button className={school.button} onClick={() => update(empty)}>
            Все олимпиады
          </button>
        </div>
      ) : dates ? (
        <div className={s.calendar}>
          {events.map(({ item, e, source }) => (
            <a key={source || item.slug + e.date + e.label} href={source || pathFor(item)}>
              <time dateTime={e.date}>{when(e)}</time>
              <Logo slug={item.slug} />
              <span>
                <b>{item.name}</b>
                <br />
                {e.label}
                {e.time && !e.label.includes("мск") && ", до " + e.time + " мск"}
                {!source && ", " + (e.grades ? gradeLabel(e.grades) : item.eligibility || gradeLabel(item.grades))}
                {!source && item.fee && ", взнос " + item.fee}
              </span>
              <ArrowUpRight />
            </a>
          ))}
        </div>
      ) : (
        <div className={s.grid}>
          {rows.map((item) => (
            <Card
              key={item.slug}
              {...{ grade, item, now }}
              reason={localReason(item, f.region)}
              saved={marks.includes(item.slug)}
              disabled={bookmarks.disabled}
              toggle={() => bookmarks.toggle(item.slug)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function CollectionGrid({
  initial,
  slugs,
  grade,
  year,
}: {
  initial: string;
  slugs: string[];
  grade: number;
  year: boolean;
}) {
  const catalog = useLocalCatalog();
  const [now, setNow] = useState(initial);
  const [onlyOpen, toggleOpen] = useState(false);
  const [selected, select] = useState("");
  const bookmarks = useBookmarks();
  useEffect(() => {
    const timer = setInterval(() => setNow(moscow()), 30000);
    return () => clearInterval(timer);
  }, []);
  const current = grade || Number(selected);
  const items = catalog
    .filter((i) => slugs.includes(i.slug) && matchesGrade(i.grades, current))
    .map((i) => (year ? { ...i, events: i.events.filter((e) => (e.end || e.date).startsWith("2027")) } : i))
    .sort(compare(now, current));
  const open = items.filter((i) => entry(i, now, current));
  const rows = onlyOpen ? open : items;
  return (
    <>
      <div className={s.controls}>
        {!grade && <Filter name="Класс" value={selected} choices={choices.grade} onChange={select} />}
        <button className={s.quick} aria-pressed={onlyOpen} onClick={() => toggleOpen(!onlyOpen)}>
          <Clock3 />
          Можно участвовать сейчас <b>{open.length}</b>
        </button>
        <a href="/olympiads#catalog">Весь каталог</a>
        <span aria-live="polite">{count(rows.length)}</span>
      </div>
      {bookmarks.failed && <p role="status">Не удалось сохранить изменение</p>}
      {!rows.length && (
        <div className={s.empty}>
          <p>С такими условиями стартов пока нет</p>
          <button
            className={school.button}
            onClick={() => {
              select("");
              toggleOpen(false);
            }}
          >
            Сбросить фильтры
          </button>
        </div>
      )}
      <div className={s.grid}>
        {rows.map((item) => (
          <Card
            key={item.slug}
            item={item}
            now={now}
            grade={current}
            saved={bookmarks.marks.includes(item.slug)}
            disabled={bookmarks.disabled}
            toggle={() => bookmarks.toggle(item.slug)}
          />
        ))}
      </div>
    </>
  );
}
