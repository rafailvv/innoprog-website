import { ArrowDown, ArrowUpRight, BookOpen, Layers, ListChecks, Plus } from "lucide-react";
import { notFound } from "next/navigation";
import { FreeCoursePromo } from "../../../imports/shared/FreeCoursePromo";
import { ResponsiveSiteFooter } from "../../components/ResponsiveSiteFooter";
import { FREE_COURSES_LINK } from "../../courseNavigation";
import { JsonLd, SITE_URL, absoluteUrl, breadcrumbJsonLd, createPageMetadata, faqPageJsonLd, webPageJsonLd } from "../../seo";
import { SvedenHeader } from "../../sveden/SvedenHeader";
import { courses, coursePath } from "../catalog";
import shared from "../free-courses.module.css";
import { content } from "./content";
import ProgramAccordion from "../../children/courses/ProgramAccordion";
import { Classroom } from "./Classroom";
import { Practice } from "./Practice";
import styles from "./landing.module.css";

const reading = {
  "python-start": ["python-razrabotchik-s-nulya", "Как выучить Python и выбрать первый проект"],
  "sql-start": ["produktovaya-analitika-metriki-ab-testy", "Как посчитать конверсию в SQL на примере сервиса с подпиской"],
  "analytics-start": ["analitik-dannyh-ili-data-scientist", "Чем отличается работа аналитика данных и Data Scientist"],
  "data-science-start": ["data-science-s-nulya", "Как собрать первый проект по Data Science и проверить модель"],
};

const projectDimensions = {
  "python-start": { width: 760, height: 154 },
  "analytics-start": { width: 1200, height: 400 },
  "sql-start": { width: 950, height: 470 },
  "data-science-start": { width: 1134, height: 576 },
};

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return courses.map(({ slug }) => ({ slug }));
}

function findCourse(slug: string) {
  return courses.find(course => course.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const { slug } = findCourse((await params).slug);
  const { title, intro } = content[slug];
  return createPageMetadata({ title, description: intro, path: coursePath(slug) });
}

function Rows({ items }: { items: [string, string][] }) {
  return items.map(([title, body]) => (
    <details key={title}>
      <summary>{title}<Plus aria-hidden="true" /></summary>
      <p>{body}</p>
    </details>
  ));
}

export default async function Landing({ params }: Props) {
  const { slug, href, artwork } = findCourse((await params).slug);
  const { title, intro, modules, result, project, audience, skills, exampleResult, exercise, questions, start } = content[slug];
  const lessonCount = modules.reduce((count, item) => count + item.topics.length, 0);
  const [article, articleTitle] = reading[slug];
  const path = coursePath(slug);
  const url = absoluteUrl(path);
  const faq: [string, string][] = [
    ...questions,
    ["Весь курс бесплатный?", "Да, все 19 уроков и задания доступны без оплаты. Зарегистрируйтесь в кабинете, чтобы сохранять прогресс и продолжать с нужного урока"],
    ["Как получить бонусный гайд?", "Выполните все задания курса. В содержании откроется раздел «Бонус», где можно скачать PDF"],
  ];

  return (
    <>
      <link rel="preload" as="image" type="image/avif" href="/free-courses/hero.avif" fetchPriority="high" />
      <JsonLd data={webPageJsonLd({ path, name: title, description: intro, primaryImage: "/free-courses/hero.avif", primaryEntityId: `${url}#course` })} />
      <JsonLd data={breadcrumbJsonLd([
        { name: "Главная", path: "/" },
        { name: FREE_COURSES_LINK.label, path: FREE_COURSES_LINK.href },
        { name: title, path },
      ])} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Course", "@id": `${url}#course`,
        url, name: title, description: intro, inLanguage: "ru-RU", isAccessibleForFree: true,
        provider: { "@id": `${SITE_URL}/#organization` },
        educationalLevel: "Для начинающих",
        teaches: modules.map(module => module.outcome),
        hasCourseInstance: { "@type": "CourseInstance", courseMode: "online" },
        hasPart: modules.map((module, index) => ({
          "@type": "LearningResource", position: index + 1, name: module.title, description: module.description,
          teaches: module.topics,
        })),
        offers: { "@type": "Offer", price: 0, priceCurrency: "RUB", url },
      }} />
      <JsonLd data={faqPageJsonLd(faq.map(([question, answer]) => ({ question, answer: [answer] })), path)} />
      <SvedenHeader freeCourse />
      <main className={shared.landing}>
        <section className={styles.hero} data-site-band="purple">
          <div className={`${shared.container} ${styles.grid}`}>
            <div className={styles.tags}><span>для новичков</span><span>{lessonCount} уроков</span><span>онлайн</span></div>
            <h1>{title}</h1>
            <img className={styles.art} alt="" {...artwork} sizes="(max-width: 767px) min(46vw, 235px), min(37.34vw, 538px)" decoding="async" />
            <p>{intro}</p>
            <div className={styles.actions}>
              <a className={shared.heroAction} data-free-course-start href={href}>начать бесплатно<span><ArrowUpRight aria-hidden="true" /></span></a>
              <a href="#program">программа <ArrowDown size={20} aria-hidden="true" /></a>
            </div>
          </div>
        </section>
        <div className={`${shared.container} ${styles.body}`}>
          <section id="project" className={styles.project}>
            <h2>Ваш первый проект</h2>
            <div className={styles.pair}>
              <div>
                <h3>{result}</h3>
                <p>{project}</p>
                <ul className={styles.skills}>{skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
              </div>
              <figure>
                <img src={`/free-courses/${slug}/project.webp`} {...projectDimensions[slug]} decoding="async" alt="" loading="lazy" />
                <figcaption>{exampleResult}</figcaption>
              </figure>
            </div>
          </section>
          <section className={styles.audience}>
            <h2>Кому подойдёт курс</h2>
            <ol>
              {audience.map(([heading, description], index) => (
                <li key={heading}>
                  <span aria-hidden="true">({index + 1})</span>
                  <h3>{heading}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <Classroom slug={slug} />
        <section id="program" className={styles.program} data-site-band="navy">
          <div className={shared.container}>
            <h2>Программа обучения</h2>
            <div className={styles.tags}>
              <span><Layers aria-hidden="true" size={18} />{modules.length} тем</span>
              <span><BookOpen aria-hidden="true" size={18} />{lessonCount} уроков</span>
              <span><ListChecks aria-hidden="true" size={18} />Автоматическая проверка</span>
            </div>
            <ProgramAccordion modules={modules} showLessons />
          </div>
        </section>
        <div className={`${shared.container} ${styles.body}`}>
          <section className={styles.challenge}>
            <h2>Попробуйте решить задачу</h2>
            <div className={styles.sample}>
              <div className={styles.editor}>
                <span>{slug === "sql-start" ? "SQL" : slug === "python-start" ? "Python" : "Данные для расчёта"}</span>
                <pre><code>{exercise.example}</code></pre>
              </div>
              <Practice key={slug} exercise={exercise} />
            </div>
          </section>
          <FreeCoursePromo className={styles.closing} slug={slug} closing={{ title: "Начните первый урок", description: start }} />
          <section id="faq" className={styles.faq}>
            <h2>Частые вопросы</h2>
            <Rows items={faq} />
          </section>
          <section className={styles.next}>
            <h2>Что изучать дальше</h2>
            <a className={styles.article} data-free-article href={`/blog/${article}`}>{articleTitle}<ArrowUpRight aria-hidden="true" /></a>
            <div className={styles.cards}>
              {courses.filter(course => course.slug !== slug).map(course => (
                <a key={course.slug} href={coursePath(course.slug)}>
                  <ArrowUpRight aria-hidden="true" />
                  <img loading="lazy" alt="" {...course.artwork} sizes="(max-width: 767px) 96px, 170px" decoding="async" />
                  <h3>{course.title}</h3>
                  <p>{content[course.slug].result}</p>
                </a>
              ))}
            </div>
          </section>
          <a className={shared.heroAction} data-course-free-catalog href={FREE_COURSES_LINK.href}>все бесплатные курсы<span><ArrowUpRight aria-hidden="true" /></span></a>
        </div>
      </main>
      <ResponsiveSiteFooter />
    </>
  );
}
