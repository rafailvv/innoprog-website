import { notFound } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import ProgramAccordion from "../ProgramAccordion";
import CourseArrow from "../CourseArrow";
import { childrenCoursePaths } from "../course-paths";
import { getChildrenCourseFaq, type ChildrenCourseFaq } from "../course-faq";
import ChildrenShell from "../../ChildrenShell";
import ChildrenFaq from "../../ChildrenFaq";
import ChildrenTrialIntro from "../../ChildrenTrialIntro";
import LeadForm from "../../school/LeadForm";
import source from "../../school/source-data.json";
import {
  childrenCourses,
  getChildrenCourse,
  childrenCoursePath,
} from "../course-data";
import {
  JsonLd,
  createPageMetadata,
  breadcrumbJsonLd,
  faqPageJsonLd,
  absoluteUrl,
  webPageJsonLd,
} from "../../../seo";
import school from "../../school/school.module.css";
import styles from "../course.module.css";

const monthlyDiscount = 27;
const olympiadMonthlyPrice = 9990;
const regularOlympiadMonthlyPrice = Math.round(olympiadMonthlyPrice / (1 - monthlyDiscount / 100));
const currencyAmount = new Intl.NumberFormat("ru-RU");

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return childrenCourses.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const course = getChildrenCourse(slug);
  if (!course) return {};
  return createPageMetadata({
    title: course.seoTitle,
    description: course.description,
    path: childrenCoursePath(slug),
    ogImage: `/og/children-${course.exam ? "informatics-exams" : slug}-v1.png`,
    ogImageAlt: `${course.title} — курс для детей ${course.age}`,
    ogImageSize: { width: 1200, height: 630 },
    keywords: [
      course.title,
      "программирование для детей",
      "онлайн-курс для школьников",
      "индивидуальные занятия",
    ],
  });
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const course = getChildrenCourse(slug);
  if (!course) notFound();
  const path = childrenCoursePath(slug);
  const isOlympiad = path === childrenCoursePaths.olympiad;
  const monthlyPrice = isOlympiad ? olympiadMonthlyPrice : 7290;
  const regularMonthlyPrice = isOlympiad ? regularOlympiadMonthlyPrice : 9990;
  const applicationCourse = `Запись на курс «${course.title}»`;
  const artwork = `/children/school/course-icon-${course.asset}`;
  const artworkCandidates = `${artwork}-420.webp 420w, ${artwork}-480.webp 480w, ${artwork}-800.webp 800w`;
  const artworkSizes = "(max-width: 1100px) 240px, max(300px, 20.84vw)";
  const waitsForFirstPaint = slug === "game-development" || course.asset === "exam";
  const faq = getChildrenCourseFaq(course);
  const story = course.story
    ? source.reviews[["amir", "eldar", "almaz"].indexOf(course.story)]
    : null;
  return (
    <ChildrenShell className={styles.shell} courseNavigation waitsForFirstPaint={waitsForFirstPaint}>
      {waitsForFirstPaint && (
        <link rel="preload" as="image" data-first-paint-preload="" imageSrcSet={artworkCandidates} imageSizes={artworkSizes} media="(width < 768px)" fetchPriority="high" />
      )}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Course",
          "@id": `${absoluteUrl(path)}#course`,
          name: course.title,
          description: course.description,
          url: absoluteUrl(path),
          inLanguage: "ru-RU",
          educationalLevel: "Школьники",
          audience: {
            "@type": "EducationalAudience",
            educationalRole: "student",
            audienceType: `Дети ${course.age}`,
          },
          provider: {
            "@type": "Organization",
            "@id": "https://innoprog.ru/#organization",
            name: "ИННОПРОГ",
            url: "https://innoprog.ru",
          },
          teaches: course.skills,
          isAccessibleForFree: false,
          typicalAgeRange: course.age.replace(" лет", "").replace("–", "-"),
          offers: {
            "@type": "Offer",
            url: `${absoluteUrl(path)}#application`,
            price: String(monthlyPrice),
            priceCurrency: "RUB",
            seller: { "@id": "https://innoprog.ru/#organization" },
            priceSpecification: {
              "@type": "UnitPriceSpecification",
              price: String(monthlyPrice),
              priceCurrency: "RUB",
              unitText: "месяц",
            },
          },
          hasCourseInstance: {
            "@type": "CourseInstance",
            courseMode: "online",
            inLanguage: "ru-RU",
          },
        }}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "Программирование для детей", path: "/children" },
          { name: course.title, path },
        ])}
      />
      <JsonLd data={faqPageJsonLd(faq.map(({ question, answer }) => ({ question, answer })), path)} />
      <JsonLd
        data={webPageJsonLd({
          path,
          name: course.seoTitle,
          description: course.description,
          primaryEntityId: `${absoluteUrl(path)}#course`,
        })}
      />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={school.container}>
            <nav className={styles.breadcrumb} aria-label="Хлебные крошки">
              <Link href="/children">Для детей</Link>
              <span aria-hidden="true">/</span>
              <span>{course.title}</span>
            </nav>
            <span className={styles.eyebrow}>Курс для детей {course.age}</span>
            <h1>{course.title}</h1>
            <div className={styles.heroCard}>
              <div>
                <div className={styles.tags}>
                  <span>Индивидуально с преподавателем</span>
                  <span>Онлайн</span>
                  <span>Практика и свои проекты</span>
                </div>
                <p>{course.lead.replace(/\.$/, "")}</p>
                <div className={styles.heroActions}>
                  <a className={`${school.button} ${styles.cta}`} href="#application" data-site-trial data-application-course={course.exam ? applicationCourse : undefined} aria-haspopup="dialog">
                    Записаться на бесплатное занятие <CourseArrow />
                  </a>
                  <a className={`${school.button} ${styles.cta} ${styles.programLink}`} href="#program">
                    Посмотреть программу <CourseArrow />
                  </a>
                </div>
                <a className={styles.license} href="/license">
                  Образовательная лицензия № Л035-01272-16/01064358
                </a>
              </div>
              <img
                src={`${artwork}-800.webp`}
                srcSet={artworkCandidates}
                sizes={artworkSizes}
                data-course-first-paint={waitsForFirstPaint ? "" : undefined}
                decoding={waitsForFirstPaint ? "sync" : undefined}
                alt={course.title}
                width={800}
                height={1200}
                fetchPriority="high"
              />
            </div>
          </div>
        </section>
        <div className={school.container}>
          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>01 / Знакомство</span>
              <h2 className={styles.sectionTitle}>
                Кому подойдёт
                <br />
                этот курс
              </h2>
            </div>
            <div className={styles.audience}>
              <p>{course.audience.replace(/\.$/, "")}</p>
              <div>
                <b>Начнём с ребёнка, а не с шаблона</b>
                <p>
                  На бесплатном вводном занятии узнаем об интересах, посмотрим
                  на текущие навыки и выберем подходящий маршрут
                </p>
              </div>
            </div>
          </section>
          <section className={styles.skillsSection} id="course-section-skills">
            <div className={styles.sectionHeading}>
              <span>02 / Навыки</span>
              <h2 className={styles.sectionTitle}>
                Чему научится
                <br />
                ваш ребёнок
              </h2>
            </div>
            <div className={styles.skills}>
              {course.skills.map((skill, i) => (
                <article key={skill}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <h3>{skill}</h3>
                </article>
              ))}
            </div>
          </section>
        </div>
        <section className={styles.program} id="program">
          <div className={school.container}>
            <div className={styles.sectionHeading}>
              <span>03 / Шаг за шагом</span>
              <h2 className={styles.sectionTitle}>
                Программа
                <br />
                обучения
              </h2>
            </div>
            <p className={styles.programIntro}>
              Основные темы направления. Глубину, порядок и темп прохождения
              подбираем после вводного занятия под уровень ребёнка
            </p>
            <ProgramAccordion modules={course.modules} />
          </div>
        </section>
        <div className={school.container}>
          <section className={styles.practice}>
            <div className={styles.sectionHeading}>
              <span>04 / Практика</span>
              <h2 className={styles.sectionTitle}>
                {course.asset === "exam" || slug === "olympiad-programming"
                  ? "Как будем практиковаться"
                  : "Что можно создать"}
              </h2>
            </div>
            <div className={styles.examples}>
              {course.examples.map((example, i) => (
                <article key={example.title}>
                  <span className={styles.exampleNumber}>({i + 1})</span>
                  <h3>{example.title}</h3>
                  <p>{example.description.replace(/\.$/, "")}</p>
                </article>
              ))}
            </div>
            <p className={styles.note}>
              Конкретные задания и проекты преподаватель подбирает по подготовке
              и интересам ученика
            </p>
          </section>
          <section className={styles.format} id="course-section-format">
            <div>
              <span className={styles.label}>
                05 / Поддержка на каждом шаге
              </span>
              <h2 className={styles.sectionTitle}>
                Учиться легче,
                <br />
                когда вы не одни
              </h2>
              <p>
                Ребёнок занимается с{" "}
                <a className="text-inherit hover:underline focus-visible:underline underline-offset-4" href="/children#teachers">преподавателем</a>{" "}
                один на один, сразу задаёт вопросы и получает обратную связь по своей работе
              </p>
              <ul>
                <li>Расписание подстраиваем под школу и другие занятия</li>
                <li>Закрепляем темы практикой и домашними заданиями</li>
                <li>Делимся с родителями результатами и прогрессом</li>
              </ul>
            </div>
            <img
              src={source.assets.lesson}
              alt="Онлайн-занятие ребёнка с преподавателем"
              width={560}
              height={380}
              loading="lazy"
              decoding="async"
            />
          </section>
          <section className={styles.result}>
            <div>
              <span className={styles.label}>06 / Результат</span>
              <h2 className={styles.sectionTitle}>
                Знания, которые
                <br />
                останутся с ребёнком
              </h2>
              <p>{course.result.replace(/\.$/, "")}</p>
              <p>После успешного окончания ИТ-курса — диплом ИННОПРОГ</p>
            </div>
            <img
              src={source.assets.certificate}
              alt="Диплом ИННОПРОГ об успешном окончании курса"
              width={420}
              height={360}
              loading="lazy"
              decoding="async"
            />
          </section>
          {story && course.story ? (
            <section className={styles.story}>
              <img
                src={story.image}
                alt={story.name}
                width={480}
                height={300}
                loading="lazy"
                decoding="async"
              />
              <div>
                <span className={styles.label}>История ученика</span>
                <h2 className={styles.sectionTitle}>{story.name}</h2>
                <p>{story.text.slice(0, 220)}…</p>
                <Link className={`${school.button} ${styles.cta}`} href={`/children/stories/${course.story}`}>
                  Читать историю и смотреть фотографии <CourseArrow />
                </Link>
              </div>
            </section>
          ) : null}
          <ChildrenFaq
            id="course-section-faq"
            className={styles.faq}
            items={faq.map((item) => ({
              question: item.question,
              answer: <FaqAnswer item={item} />,
            }))}
          />
          <ChildrenTrialIntro />
        </div>
        <section className={styles.application} id="application">
          <div className={school.container}>
            <div>
              <span className={styles.label}>
                Начните с бесплатного занятия
              </span>
              <h2 className={styles.sectionTitle}>
                Попробуйте
                <br />
                Разберитесь
                <br />
                <em>Выберите своё</em>
              </h2>
              <p>
                Оставьте заявку на курс «{course.title}». Обсудим ваши цели,
                познакомимся с ребёнком и подберём удобное время
              </p>
              <div className={styles.price} id="course-section-price">
                <span>Стоимость обучения</span>
                <del>{currencyAmount.format(regularMonthlyPrice)}&nbsp;руб</del>
                <b><span>от</span> {currencyAmount.format(monthlyPrice)} <span>руб в месяц</span></b>
                <span className={school.discount}>−{monthlyDiscount}%</span>
              </div>
            </div>
            <div className={styles.formCard}>
              <h3>Заявка на курс</h3>
              <p>{course.title}</p>
              <LeadForm
                course={applicationCourse}
                formId={`children-${course.slug}`}
              />
            </div>
          </div>
        </section>
        {slug === "informatics-exams" && (
          <section className={`${school.container} ${styles.related}`}>
            <h2 className={styles.sectionTitle}>Выберите формат подготовки</h2>
            <p className={styles.programIntro}>
              Чтобы подтянуть школьную информатику,{' '}
              <a className="text-inherit underline underline-offset-4" href="#program">посмотрите общую программу</a>.
              Для подготовки к экзамену выберите ОГЭ или ЕГЭ.
            </p>
            <div>
              <Link className={`${school.button} ${styles.cta}`} href={childrenCoursePaths.oge}>
                Подробнее об ОГЭ <CourseArrow />
              </Link>
              <Link className={`${school.button} ${styles.cta}`} href={childrenCoursePaths.ege}>
                Подробнее о ЕГЭ <CourseArrow />
              </Link>
            </div>
          </section>
        )}
        <section className={`${school.container} ${styles.related}`}>
          <h2 className={styles.sectionTitle}>Другие направления</h2>
          <div>
            {childrenCourses
              .filter((c) => c.slug !== slug && !c.exam)
              .map((c) => (
                <Link className={`${school.button} ${styles.cta}`} href={childrenCoursePath(c.slug)} key={c.slug}>
                  {c.title} <CourseArrow />
                </Link>
              ))}
          </div>
        </section>
      </main>
    </ChildrenShell>
  );
}

function FaqAnswer({ item }: { item: ChildrenCourseFaq }) {
  const text = item.answer[0];
  const links = [...(item.link ? [item.link] : []), ...(item.links ?? [])];
  const matches = links
    .map((link) => ({ ...link, index: text.indexOf(link.label) }))
    .filter((link) => link.label.length > 0 && link.index >= 0)
    .sort((a, b) => a.index - b.index);
  const parts: ReactNode[] = [];
  let cursor = 0;
  for (const link of matches) {
    if (link.index < cursor) continue;
    parts.push(text.slice(cursor, link.index));
    parts.push(<Link key={`${link.href}-${link.index}`} className="text-inherit underline underline-offset-4" href={link.href}>{link.label}</Link>);
    cursor = link.index + link.label.length;
  }
  parts.push(text.slice(cursor));
  return <>{parts}</>;
}
