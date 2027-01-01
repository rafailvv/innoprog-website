import { localPreview, previewPrefix } from "../../../preview";
import { childTasks } from "../../../components/practiceData";
import { notFound } from "next/navigation";
import Link from "next/link";
import NearViewportImage from "../../../components/NearViewportImage";
import {
  Box, Braces, BrainCircuit, ClipboardCheck, Compass, Code2, Database, FileSearch,
  Gamepad2, GitBranch, Image, ListChecks, MonitorSmartphone, Network, PanelsTopLeft,
  Play, Settings2, Sparkles, Table2, Target, Timer, type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import ProgramAccordion from "../ProgramAccordion";
import ChildrenCourseHero from "../ChildrenCourseHero";
import ChildrenCourseBenefits from "../ChildrenCourseBenefits";
import CoursePracticeCarousel from "../CoursePracticeCarousel";
import { tutorCourse, tutorTask } from "../tutor/content";
import TutorProjects from "../tutor/TutorProjects";
import CourseArrow from "../CourseArrow";
import { childrenCourseLinks, childrenCoursePaths, childrenExamSlugs } from "../course-paths";
import { getChildrenCourseFaq, type ChildrenCourseFaq } from "../course-faq";
import ChildrenShell from "../../ChildrenShell";
import ChildrenFaq from "../../ChildrenFaq";
import ChildrenTrialIntro from "../../ChildrenTrialIntro";
import LeadForm from "../../school/LeadForm";
import { LazyAutoplayVideo } from "../../../components/LazyAutoplayVideo";
import { Practice } from "../../../components/Practice";
import { childrenPaymentNote } from "../../lesson-price";
import ChildrenTeachers from "../../school/ChildrenTeachers";
import { gameDevelopmentTeachers, neuralNetworksTeachers, examAndOlympiadTeachers, tutorTeachers, webDevelopmentTeachers } from "../../school/teacher-data";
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

const showChildMinuteTask = false;
const monthlyDiscount = 27;
const olympiadMonthlyPrice = 9990;
const regularOlympiadMonthlyPrice = Math.round(olympiadMonthlyPrice / (1 - monthlyDiscount / 100));
const currencyAmount = new Intl.NumberFormat("ru-RU");

type SkillStyle = readonly [icon: LucideIcon, tone: "blue" | "mint" | "amber" | "lavender"];

const skillStyles: Partial<Record<string, readonly SkillStyle[]>> = {
  [tutorCourse.slug]: [[Braces, "blue"], [GitBranch, "mint"], [Table2, "amber"], [Code2, "lavender"]],
  python: [[Braces, "blue"], [GitBranch, "mint"], [ListChecks, "amber"], [PanelsTopLeft, "lavender"]],
  "web-development": [[Code2, "lavender"], [Image, "amber"], [Play, "blue"], [MonitorSmartphone, "mint"]],
  [childrenExamSlugs.oge]: [[GitBranch, "amber"], [Table2, "mint"], [Code2, "lavender"], [Timer, "blue"]],
  [childrenExamSlugs.ege]: [[Network, "blue"], [GitBranch, "lavender"], [Table2, "mint"], [Timer, "amber"]],
  "olympiad-programming": [[FileSearch, "amber"], [Timer, "blue"], [Database, "lavender"], [ClipboardCheck, "mint"]],
  "neural-networks": [[BrainCircuit, "lavender"], [Database, "blue"], [Settings2, "mint"], [Sparkles, "amber"]],
  "game-development": [[Gamepad2, "mint"], [Box, "lavender"], [Network, "amber"], [ClipboardCheck, "blue"]],
};

const audienceIcons = [Sparkles, Compass, Target];

const olympiadLogos = [
  { name: "Ломоносов", file: "lomonosov", width: 240, height: 230 },
  { name: "Высшая проба", file: "vysshaya-proba", width: 400, height: 245 },
  { name: "Innopolis Open", file: "innopolis-open", width: 400, height: 225 },
  { name: "Олимпиада «Физтех» (МФТИ)", file: "phystech", width: 200, height: 200 },
  { name: "Технокубок", file: "technocup", width: 400, height: 214 },
  { name: "ВсОШ — Всероссийская олимпиада школьников", file: "vsosh", width: 538, height: 76 },
];

function storyExcerpt(text: string) {
  const limit = 220;
  if (text.length <= limit) return text;

  const sentenceEnd = text.slice(0, limit + 30).lastIndexOf(". ");
  const boundary = sentenceEnd >= limit - 40 ? sentenceEnd : text.lastIndexOf(" ", limit);
  const excerpt = boundary > 0 ? text.slice(0, boundary) : text.split(/\s/, 1)[0];
  return `${excerpt.replace(/[\s,;:–—]+$/, "")}…`;
}

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return (localPreview ? [...childrenCourses, tutorCourse] : childrenCourses).map(({ slug }) => ({ slug }));
}
function courseImage(slug: string) {
  return slug === tutorCourse.slug ? `${previewPrefix}/children/school/tutor/progress.webp` : `/og/children-${slug}-v2.png`;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const course = getChildrenCourse(slug);
  if (!course) return {};
  const isTutor = course.asset === "tutor";
  return createPageMetadata({
    title: course.seoTitle,
    description: course.description,
    path: childrenCoursePath(slug),
    ogImage: courseImage(slug),
    ogImageAlt: isTutor ? "Школьник показывает маме решение задачи по информатике" : `${course.title} — курс для детей ${course.age}`,
    ogImageSize: isTutor ? { width: 960, height: 640 } : { width: 1200, height: 630 },
    keywords: isTutor ? [course.title, "информатика для школьников", "подготовка к ОГЭ и ЕГЭ по информатике"] : [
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
  const isTutor = course.asset === "tutor";
  const isPython = slug === "python";
  const isWeb = path === childrenCoursePaths.web;
  const isExam = path === childrenCoursePaths.oge || path === childrenCoursePaths.ege;
  const isOlympiad = path === childrenCoursePaths.olympiad;
  const isGames = path === childrenCoursePaths.games;
  const isNeuralNetworks = path === childrenCoursePaths.ai;
  const diplomaTitle = isGames ? "Разработка 3D-игр" : isNeuralNetworks ? "Нейросети и ИИ" : course.title;
  const lessonVideo = isNeuralNetworks
    ? source.assets.neuralNetworksLesson
    : isOlympiad ? source.assets.olympiadLesson
    : isGames ? source.assets.unrealLesson
    : isWeb ? source.assets.webLesson
    : source.assets.lesson;
  const teachers = isNeuralNetworks
    ? neuralNetworksTeachers
    : isExam || isOlympiad ? examAndOlympiadTeachers
    : isGames ? gameDevelopmentTeachers
    : isWeb ? webDevelopmentTeachers
    : isTutor ? tutorTeachers : undefined;
  const practiceTitle = course.practiceTitle ?? "Что создают наши ученики";
  const monthlyPrice = isOlympiad ? olympiadMonthlyPrice : 7290;
  const regularMonthlyPrice = isOlympiad ? regularOlympiadMonthlyPrice : 9990;
  const applicationCourse = isTutor ? course.title : `Запись на курс «${course.title}»`;
  const faq = getChildrenCourseFaq(course);
  const story = course.story
    ? source.reviews[["amir", "eldar", "almaz"].indexOf(course.story)]
    : null;
  return (
    <ChildrenShell className={`${styles.shell} ${styles.courseShell}${isTutor ? ` ${styles.tutorShell}` : ""}${isPython ? ` ${styles.pythonShell}` : ""}`} compactHeader courseNavigation waitsForFirstPaint>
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
            "@type": "EducationalOrganization",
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
          primaryImage: courseImage(slug),
          primaryEntityId: `${absoluteUrl(path)}#course`,
        })}
      />
      <main className={styles.main}>
        <ChildrenCourseHero course={course} applicationCourse={applicationCourse} />
        <div className={styles.courseIntro}>
          <div className={school.container}>
            <dl className={styles.courseFacts} aria-label="Условия обучения">
              <div><dt>Возраст</dt><dd>{course.age}</dd></div>
              <div>
                <dt>
                  <span className={styles.fullFormat}>Индивидуальные занятия</span>
                  <span className={styles.shortFormat}>Занятие один на один</span>
                </dt>
                <dd>45–60 минут</dd>
              </div>
              <div><dt>Первое занятие</dt><dd>Бесплатно</dd></div>
              <div><dt>За месяц без рассрочки</dt><dd>от {currencyAmount.format(monthlyPrice)} ₽</dd></div>
            </dl>
            <section className={isOlympiad ? `${styles.audienceSection} ${styles.olympiadAudience}` : styles.audienceSection} id="course-section-audience" aria-labelledby="course-audience-title">
              <h2 className={styles.sectionTitle} id="course-audience-title">
                {isTutor ? "С чем поможет репетитор" : isPython ? "Кому подойдет обучение" : "Кому подойдёт это обучение"}
              </h2>
              <ul className={styles.audienceCards} role="list">
                {course.audience.cards.map(({ title, description }, index) => {
                  const Icon = audienceIcons[index];
                  return (
                    <li key={title}>
                      <h3><Icon size={20} aria-hidden="true" />{title}</h3>
                      <p>{description.replace(/\.$/, "")}</p>
                    </li>
                  );
                })}
              </ul>
              {isOlympiad && (
                <>
                <ul className={styles.olympiadLogos} role="list" aria-label="Олимпиады, к которым готовим">
                  {olympiadLogos.map(({ name, file, width, height }) => (
                    <li key={file} data-olympiad={file}>
                      <NearViewportImage src={`/children/olympiads/${file}.webp`} alt={name} width={width} height={height} fetchPriority="low" decoding="async" />
                    </li>
                  ))}
                </ul>
                <Link href="/olympiads" prefetch={false} className={styles.catalogLink}>Календарь олимпиад по информатике →</Link>
                </>
              )}
              <div className={styles.audienceLesson}>
                <div className={styles.audienceLessonCopy}>
                  <h3>{course.audience.lesson.title}</h3>
                  <p>{course.audience.lesson.description.replace(/\.$/, "")}</p>
                  <a className={styles.audienceLessonLink} href="#application">
                    записаться на бесплатное занятие <CourseArrow />
                  </a>
                </div>
                <div className={styles.audiencePortrait}>
                  <NearViewportImage showWithoutJavaScript src={isTutor ? `${previewPrefix}/children/school/tutor/trial.webp` : "/children/school/audience-lesson-boy.webp"} alt="" width={640} height={800} loading="lazy" decoding="async" />
                </div>
              </div>
            </section>
            <section className={styles.skillsSection} id="course-section-skills">
              <div className={styles.sectionHeading}>
                <h2 className={styles.sectionTitle}>Чему научится ваш ребёнок</h2>
              </div>
              <div className={styles.skills}>
                {course.skills.map((skill, index) => {
                  const [Icon, tone] = skillStyles[slug]?.[index] ?? [Code2, "blue"];
                  return (
                    <article key={skill} data-tone={tone}>
                      <span className={styles.skillIcon}><Icon aria-hidden="true" /></span>
                      <h3>{skill}</h3>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
        <div className={school.container}>
          <section className={styles.practice} id="course-section-practice">
            <div className={styles.sectionHeading}>
              <h2 className={styles.sectionTitle}>{practiceTitle}</h2>
            </div>
            {isTutor ? <TutorProjects examples={course.examples} /> : (
              <>
                <div className={styles.practiceGrid}>
                  <CoursePracticeCarousel key={slug} examples={course.examples} label={isPython ? "Примеры проектов на Python" : practiceTitle} />
                  <div className={styles.examples}>
                    {course.examples.map((example) => example.description && (
                      <article key={example.title}>
                        <h3>{example.title}</h3>
                        <p>{example.description}</p>
                      </article>
                    ))}
                  </div>
                </div>
                <p className={styles.note}>
                  {course.practiceTitle
                    ? "Преподаватель подбирает задания под уровень ученика и помогает разобрать ошибки"
                    : "Преподаватель может подбирать проекты с учётом интересов ученика"}
                </p>
              </>
            )}
          </section>
          <section className={styles.format} id="course-section-format">
            <h2 className={`${styles.sectionTitle} ${styles.teacherSectionTitle}`}>{isTutor ? "Как проходит занятие с репетитором" : "Учиться легче с опытными преподавателями"}</h2>
            <div>
              <p>
                {course.formatDescription ?? (
                  <>
                    Ребёнок занимается с{" "}
                    <a className="text-inherit hover:underline focus-visible:underline underline-offset-4" href="#course-section-teachers">преподавателем</a>{" "}
                    один на один, сразу задаёт вопросы и получает обратную связь по своей работе
                  </>
                )}
              </p>
              <ul>
                {isTutor ? (
                  <>
                    <li>Сначала ученик объясняет, какой ответ ожидает от программы</li>
                    <li>Вместе с репетитором проверяет код по шагам и находит причину ошибки</li>
                    <li>Меняет исходные данные и проверяет исправленное решение сам</li>
                  </>
                ) : (
                  <>
                    <li>Расписание занятий подстраиваем под школу и другие кружки</li>
                    <li>Закрепляем темы на практике и домашними заданиями</li>
                    <li>Делимся с родителями результатами и прогрессом ребенка</li>
                  </>
                )}
              </ul>
            </div>
            <LazyAutoplayVideo
              className={`${styles.lessonVideo}${isOlympiad ? ` ${styles.olympiadLessonVideo}` : ""}${isWeb ? ` ${styles.webLessonVideo}` : ""}`}
              {...lessonVideo}
              deferPoster
              courseAutoplay={isNeuralNetworks || isWeb}
            />
          </section>
          <ChildrenTeachers
            id="course-section-teachers"
            headingClassName={`${styles.sectionTitle} ${styles.teacherSectionTitle}`}
            teachers={teachers}
          />
        </div>
        <section className={styles.program} id="program">
          <div className={school.container}>
            <div className={styles.sectionHeading}>
              <h2 className={styles.sectionTitle}>{course.programTitle}</h2>
            </div>
            <p className={styles.programIntro}>
              {isTutor
                ? "Выберите интересующую тему, чтобы посмотреть примеры заданий — на первом занятии преподаватель поможет определить, с чего начать"
                : "Основные темы направления. Глубину, порядок и темп прохождения подбираем после вводного занятия под уровень ребёнка"}
            </p>
            <ProgramAccordion modules={course.modules} chevron={<CourseArrow className="site-course-program-chevron" />} />
          </div>
        </section>
        <div className={school.container}>
          {showChildMinuteTask && (
            <Practice variant="child" task={isTutor ? tutorTask : childTasks[slug]} key={slug} />
          )}
          <section className={styles.result}>
            <div>
              <h2 className={styles.sectionTitle}>
                {isTutor ? "Отслеживайте прогресс ребёнка" : <>Знания, которые<br />останутся с ребёнком</>}
              </h2>
              <p>{course.result.replace(/\.$/, "")}</p>
              {isTutor ? (
                <p>Вы сможете следить за успехами ребёнка и видеть, как меняются его оценки в школе. Если возникнут вопросы, мы всегда на связи</p>
              ) : <p>После успешного окончания ИТ-курса — диплом ИННОПРОГ</p>}
            </div>
            <img
              src={isTutor ? courseImage(slug) : `/children/school/diplomas/${course.slug}.webp`}
              alt={isTutor ? "Школьник объясняет маме решение на экране ноутбука" : `Образец диплома ИННОПРОГ по направлению «${diplomaTitle}»`}
              width={420}
              height={360}
              loading="lazy"
              decoding="async"
            />
          </section>
          <ChildrenCourseBenefits tutor={isTutor} />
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
                <span className={styles.label}>Истории учеников</span>
                <h2 className={styles.sectionTitle}>{story.name}</h2>
                <p>{storyExcerpt(story.text)}</p>
                <Link prefetch={false} className={`${school.button} ${styles.cta}`} href={`/children/stories/${course.story}`}>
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
          {!isTutor && <ChildrenTrialIntro />}
        </div>
        <section className={styles.application} id="application">
          <span id="course-section-price" className={styles.applicationAnchor} aria-hidden="true" />
          <div className={school.container}>
            <div className={styles.applicationSummary}>
              <h2 className={styles.sectionTitle}>Приходите на <em>бесплатное занятие!</em></h2>
              <p>
                {isTutor
                  ? "В пожеланиях укажите класс ребёнка и тему, с которой нужна помощь — так преподаватель сможет подобрать задачу к первой встрече"
                  : "Вы можете выбрать направление сразу или определиться с решением после урока. За час мы познакомимся, подберем курс под интересы ребенка и попробуем сферу на практике"}
              </p>
              <div className={styles.price}>
                <span>Стоимость обучения</span>
                <del>{currencyAmount.format(regularMonthlyPrice)}&nbsp;руб</del>
                <b><span>от</span> {currencyAmount.format(monthlyPrice)} <span>руб в месяц</span></b>
                <span className={school.discount}>−{monthlyDiscount}%</span>
                <small className={styles.pricePaymentNote}>{childrenPaymentNote}</small>
              </div>
            </div>
            <div className={styles.formCard}>
              <h3>Запись на бесплатное занятие</h3>
              <LeadForm
                course={applicationCourse}
                formId={`children-${course.slug}`}
              />
            </div>
          </div>
        </section>
        <section className={`${school.container} ${styles.related}`} aria-labelledby="related-directions">
          <h2 className={styles.sectionTitle} id="related-directions">Другие направления</h2>
          <div>
            {childrenCourseLinks
              .filter(({ href }) => href !== childrenCoursePath(slug))
              .map(({ href, label }) => (
                <Link prefetch={false} className={`${school.button} ${styles.cta}`} href={href} key={href}>
                  {label} <CourseArrow />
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
    parts.push(<Link prefetch={false} key={`${link.href}-${link.index}`} className="text-inherit underline underline-offset-4" href={link.href}>{link.label}</Link>);
    cursor = link.index + link.label.length;
  }
  parts.push(text.slice(cursor));
  return <>{parts}</>;
}
