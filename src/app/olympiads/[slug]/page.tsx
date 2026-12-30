import Collection, { collectionMetadata } from "../Collection";
import { collections } from "../collections";
import { notFound } from "next/navigation";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { ArticleContents } from "../../blog/ArticleContents";
import { ArticleBody } from "../../blog/ArticleBody";
import blog from "../../blog/blog.module.css";
import school from "../../children/school/school.module.css";
import { childrenCoursePaths } from "../../children/courses/course-paths";
import { createPageMetadata, JsonLd, breadcrumbJsonLd, webPageJsonLd, faqPageJsonLd } from "../../seo";
import {
  catalog,
  entry,
  portalPaused,
  linkPaused,
  gradeLabel,
  humanDate,
  moscow,
  pathFor,
  rank,
  registry,
  season,
  when,
  area,
  type Olympiad,
} from "../catalog";
import SiriusSchedule from "../SiriusSchedule";
import { Logo } from "../Logo";
import { archiveYears, pastEvents, seasonLabel } from "../seasons";
import { difficulty, reviews } from "../difficulty";
import s from "../olympiads.module.css";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";
function find(slug: string) {
  const item = catalog.find((i) => i.slug === slug);
  if (!item) notFound();
  return item;
}
const titleFor = (item: Olympiad) => {
  const name = item.slug === "ioip" ? "ИОИП — информатика и программирование" : item.name;
  return (
    name +
    (name.includes(" по ") ||
    name.includes(" — ") ||
    ["telecom-planet", "future-tech", "snail-wedo", "gorod-robo", "ioip", "rosseti", "coderun-snow"].includes(item.slug) ||
    item.slug.startsWith("nto-")
      ? ""
      : " по информатике") +
    " " +
    season
  );
};
function descriptionFor(item: Olympiad) {
  const format = item.format === "Онлайн → очно" ? "онлайн и очно" : item.format.toLowerCase();
  const level = item.level ? ", " + ["", "I", "II", "III"][item.level] + " уровень РСОШ" : "";
  const details = item.events.length
    ? "Сроки этапов, условия участия и материалы для подготовки"
    : "Условия участия и подготовка. Расписание пока не опубликовано";
  return titleFor(item) + ". " + (item.eligibility || gradeLabel(item.grades)) + ", " + format + level + ". " + details;
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const group = collections.find(c => c.slug === slug);
  if (group) return collectionMetadata(group);
  const item = find(slug);
  return createPageMetadata({
    path: pathFor(item),
    title: titleFor(item),
    description: descriptionFor(item),
  });
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const group = collections.find(c => c.slug === slug);
  if (group) return <Collection group={group}/>;
  const item = find(slug);
  const now = moscow();
  const event = entry(item, now);
  const paused = portalPaused(item, now);
  const organizer = paused ? "https://robofinist.ru/" : item.site;
  const steps = paused
    ? "«РобоФинист» объявил новогодний перерыв. Страницы соревнований и формы недоступны. Уточните сроки у организатора, если планируете участвовать"
    : item.steps;
  const title = titleFor(item);
  const scale =
    difficulty(item, item.grades[0]).skill !== difficulty(item, 11).skill
      ? "для младших " +
        difficulty(item, item.grades[0]).title.toLowerCase() +
        ", для старших " +
        difficulty(item, 11).title.toLowerCase()
      : difficulty(item).title.toLowerCase();
  const eligibility =
    item.level === null
      ? "ВсОШ проводится отдельно от перечневых олимпиад. Для поступления имеет значение результат заключительного этапа и соответствие профиля направлению вуза"
      : item.level === 0
        ? "Этот старт мы отнесли к практике. Уровня в перечне Минобрнауки по информатике у него нет"
        : `В перечне Минобрнауки на ${season} учебный год это олимпиада № ${item.number}. У профиля «${item.profile}» ` +
          ["", "I", "II", "III"][item.level] +
          " уровень. Условия приёма без вступительных испытаний или зачёта 100 баллов определяет вуз. Проверьте профиль, класс получения диплома и требования к результату ЕГЭ";
  const questions = [
    { question: "Какой уровень у олимпиады?", answer: eligibility },
    { question: "Как принять участие?", answer: steps },
    { question: "С каких заданий начать?", answer: item.practice },
  ];
  const isSchoolRound = item.level === null;
  const entries = [
    ...(isSchoolRound ? [{ id: "school", title: "Разборы по регионам" }] : []),
    { id: "dates", title: "Сроки и этапы" },
    { id: "participation", title: "Как участвовать" },
    ...(item.regions ? [{ id: "regions", title: "Региональные отборы" }] : []),
    { id: "level", title: "Уровень и сложность" },
    { id: "tasks", title: "Задания и разборы" },
    { id: "sources", title: "Источники" },
  ];
  const past = archiveYears(item);
  const related = catalog
    .filter((i) => i.slug !== item.slug)
    .sort(
      (a, b) =>
        Number(area(b) === area(item)) - Number(area(a) === area(item)) ||
        Number(b.skill === item.skill) - Number(a.skill === item.skill),
    )
    .slice(0, 3);
  return (
    <article className={school.container + " " + s.detail}>
      <JsonLd
        data={{
          ...webPageJsonLd({
            path: pathFor(item),
            name: title,
            description: descriptionFor(item),
            significantLinks: ["/olympiads", childrenCoursePaths.olympiad, ...related.map(pathFor)],
          }),
          about: { "@type": "Thing", name: item.name, url: organizer },
        }}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Для детей", path: "/children" },
          { name: "Олимпиады по информатике", path: "/olympiads" },
          { name: item.name, path: pathFor(item) },
        ])}
      />
      <JsonLd
        data={faqPageJsonLd(
          questions.map((q) => ({ ...q, answer: [q.answer] })),
          pathFor(item),
        )}
      />
      <nav aria-label="Хлебные крошки" className={blog.breadcrumbs + " " + s.trail}>
        <a href="/children">Для детей</a>
        <a href="/olympiads#catalog">
          <ChevronRight aria-hidden size={16} />
          Олимпиады по информатике
        </a>
        <span aria-current="page">
          <ChevronRight aria-hidden size={16} />
          {item.name}
        </span>
      </nav>
      <div className={blog.articleHeader}>
        <div className={school.courseBadges}>
          {[season, item.eligibility || gradeLabel(item.grades), rank(item.level), item.format, item.region && (item.region.length > 70 ? "Ограничения по регионам" : item.region), item.fee && "Взнос " + item.fee].filter(Boolean).map((v) => (
            <span key={v} className={school.age}>
              {v}
            </span>
          ))}
        </div>
        <div className={s.detailTitle} data-long={item.name.length > 35}>
          <Logo slug={item.slug} />
          <h1>{title.replace(" " + season, "")}</h1>
        </div>
        <b>{item.organizer}</b>
        <p className={blog.articleExcerpt}>{item.info}</p>
        {event && (
          <p className={s.openNow}>
            <b>
              {event.label}
              {event.grades && " (" + gradeLabel(event.grades) + ")"}
            </b>{" "}
            — {when(event)}
            {event.time && !event.label.includes("мск") && ", до " + event.time + " мск"}
          </p>
        )}
        <div className={s.links}>
          <a className={blog.primaryLink} href={(event && item.register) || organizer}>
            {event?.grades
              ? "Участвовать (" + gradeLabel(event.grades) + ")"
              : event
                ? "Перейти к участию"
                : paused ? "Сообщение портала" : "Сайт организатора"}{" "}
            <ArrowUpRight />
          </a>
          <a href="#tasks">Задания для подготовки</a>
          <a href={childrenCoursePaths.olympiad}>Подготовка с преподавателем</a>
        </div>
      </div>
      <div className={blog.articleLayout}>
        <ArticleContents entries={entries} heading="Об олимпиаде" />
        <div className={blog.prose}>
          {isSchoolRound && (
            <section id="school" className={blog.articleSection}>
              <h2>Школьный этап по регионам</h2>
              <SiriusSchedule slug={item.slug} />
            </section>
          )}
          <section id="dates" className={blog.articleSection}>
            <h2>Когда проходит олимпиада?</h2>
            {item.events.length ? (
              <ArticleBody
                block={{
                  type: "table",
                  caption: "Расписание на " + season + " учебный год",
                  columns: ["Дата", "Этап"],
                  rows: item.events.map((e) => [
                    when(e) + (e.time && !e.label.includes("мск") ? ", до " + e.time + " мск" : ""),
                    e.label + (e.grades ? ", " + gradeLabel(e.grades) : ""),
                  ]),
                }}
              />
            ) : (
              <p>
                Даты сезона {season} пока не подтверждены. Проверьте объявления организатора перед
                регистрацией
              </p>
            )}
            {past.length > 0 && (
              <div className={s.links}>
                Архив по годам
                {past.map((year) => (
                  <a key={year} href={pastEvents(year, [item], 0)[0].source + "#timetable"}>
                    {seasonLabel(year)} <ArrowUpRight size={16} />
                  </a>
                ))}
              </div>
            )}
            {item.note && (
              <ArticleBody block={{ type: "note", title: "Обратите внимание", text: item.note }} />
            )}
          </section>
          <section id="participation" className={blog.articleSection}>
            <h2>Как принять участие?</h2>
            <p>{steps}</p>
            {paused && <p>{item.steps}</p>}
            {event && (
              <a className={blog.primaryLink} href={item.register || item.site}>
                К организатору <ArrowUpRight />
              </a>
            )}
          </section>
          {item.regions && (
            <section id="regions" className={blog.articleSection}>
              <h2>Региональные отборы ВКОШП</h2>
              <p>Выберите регион, чтобы открыть условия отбора. Если в вашем регионе нет своего тура, посмотрите правила интернет-отбора в конце списка</p>
              <details className={s.regions}>
                <summary>Все отборы сезона {season} ({item.regions.length})</summary>
                {item.regions.map(({ name, date, note, url }) => (
                  <div key={name}>
                    <a href={url}>{name} <ArrowUpRight size={17} /></a>
                    {date ? <time dateTime={date}>{humanDate(date, true)}</time> : <span>Дата не указана</span>}
                    <p>{note}</p>
                  </div>
                ))}
              </details>
            </section>
          )}
          <section id="level" className={blog.articleSection}>
            <h2>Какой уровень у олимпиады?</h2>
            <p>{eligibility}</p>
            <h3>Сложность старта по оценке ИННОПРОГ — {scale}</h3>
            <p>{difficulty(item).explanation}</p>
            {reviews[item.slug] && (
              <a href={reviews[item.slug]}>
                Читать отзыв или интервью <ArrowUpRight size={18} />
              </a>
            )}
          </section>
          <section id="tasks" className={blog.articleSection}>
            <h2>С каких заданий начать?</h2>
            <p>{item.practice}</p>
            <div className={s.links}>
              {!paused && <a className={blog.primaryLink} href={item.archive}>
                {item.archive.endsWith(".pdf") ? "Материалы для подготовки (PDF)" : "Материалы для подготовки"}{" "}
                <ArrowUpRight />
              </a>}
              {item.resources?.map(({ url, label }) => (
                <a key={url} href={url}>{label} <ArrowUpRight size={18} /></a>
              ))}
              {item.sample && !linkPaused(item.sample, now) && (
                <a href={item.sample}>
                  Пример заданий{item.sample.endsWith(".pdf") ? " (PDF)" : item.sample.endsWith(".docx") ? " (DOCX)" : ""} <ArrowUpRight size={18} />
                </a>
              )}
            </div>
          </section>
          <section id="sources" className={blog.articleSection}>
            <h2>Источники</h2>

            <div className={s.links}>
              <a href={organizer}>{paused ? "Сообщение «РобоФиниста»" : "Организатор"}</a>
              {item.calendar && (
                <a href={item.calendar}>
                  {item.calendar.startsWith("https://olimpiada.ru/")
                    ? "Олимпиада.ру"
                    : "Расписание организатора"}
                </a>
              )}
              {item.extra && !linkPaused(item.extra, now) && <a href={item.extra}>Дополнительные сведения</a>}
              {!!item.level && <a href="https://rsr-olymp.ru/">Таблица РСОШ</a>}
              {!!item.level && <a href={registry}>Приказ № 521</a>}
            </div>
          </section>
          <section className={blog.articleSection}>
            <h2>Другие олимпиады</h2>
            <div className={s.related}>
              {related.map((i) => (
                <a key={i.slug} href={pathFor(i)}>
                  <Logo slug={i.slug} />
                  <span>
                    {i.name}
                    <small>
                      {i.eligibility || gradeLabel(i.grades)}, {rank(i.level)}
                    </small>
                  </span>
                  <ChevronRight size={20} />
                </a>
              ))}
            </div>
            <a href="/olympiads#catalog">Весь каталог</a>
          </section>
        </div>
      </div>
    </article>
  );
}
