"use client";

import { getLandingScale } from "../../landingScale";
import ChildrenMobileMenu from "../ChildrenMobileMenu";
import ChildrenFaq from "../ChildrenFaq";
import ChildrenTrialIntro from "../ChildrenTrialIntro";
import { childrenLessonPrice, childrenPaymentNote } from "../lesson-price";
import { childrenCourseLinks, childrenCoursePaths } from "../courses/course-paths";

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Bot, BrainCircuit, Gamepad2, PanelsTopLeft, CalendarDays, CalendarOff, CodeXml, Compass, GraduationCap, Laptop, Layers, Trophy, UserRound, UsersRound, WalletCards, Workflow } from "lucide-react";
import mobileHomePaths from "../../../imports/MainScreenMobile/svg-paths";
import ChildrenApplicationDialog, { defaultApplicationDescription } from "./ChildrenApplicationDialog";
import { SiteHeader } from "../../components/ResponsiveSiteHeader";
import { ResponsiveSiteFooter } from "../../components/ResponsiveSiteFooter";
import data from "./source-data.json";
import styles from "./school.module.css";
import { heroPhoto, mobileHeroMedia, mobileHeroPhoto } from "./hero-image";
import LeadForm from "./LeadForm";
import SchoolComparison from "./SchoolComparison";
import NearViewportImage from "../../components/NearViewportImage";
import { LazyAutoplayVideo } from "../../components/LazyAutoplayVideo";
import ChildrenTeachers from "./ChildrenTeachers";
import ChildrenCourseBenefits from "../courses/ChildrenCourseBenefits";

function CtaArrow() {
  return (
    <span className={styles.heroCtaIcon} aria-hidden="true">
      <svg viewBox="0 0 16.65 16.64" fill="none">
        <path d={mobileHomePaths.p2b850d80} stroke="currentColor" />
      </svg>
    </span>
  );
}

const a = data.assets;
const faqItems = data.faq.map(([question, answer]) => ({ question, answer }));
const interests = [
  ["python", "Написать бота", Bot],
  ["web", "Сделать сайт", PanelsTopLeft],
  ["games", "Создать игру", Gamepad2],
  ["ai", "Обучить нейросеть", BrainCircuit],
  ["olympiad", "Решать олимпиадные задачи", Trophy],
  ["exam", "Сдать ОГЭ или ЕГЭ", GraduationCap],
] as const;

const courses = [
  {
    id: "python",
    titleLines: ["программирование", "на Python"],
    age: "9–17 лет",
    level: "beginner",
    bullets: [
      "Научим писать код и создавать приложения",
      "Покажем, как применять Python на\u00a0практике",
      "Создадим полезные мини-проекты",
    ],
  },
  {
    id: "web",
    titleLines: ["создание сайтов", "с нуля"],
    age: "9–17 лет",
    level: "beginner",
    bullets: [
      "Научим создавать сайты",
      "Покажем, как добавлять анимации",
      "Создадим 3 сайта для портфолио",
    ],
  },
  {
    id: "exam",
    titleLines: ["информатика", "ОГЭ/ЕГЭ"],
    age: "14–17 лет",
    level: "beginner",
    bullets: [
      "ОГЭ для 9 класса, ЕГЭ для 11 класса",
      "Разберём задачи на логику и алгоритмы",
      "Решим пробный вариант и разберём ошибки",
    ],
  },
  {
    id: "olympiad",
    titleLines: ["олимпиадное", "программирование"],
    age: "12–17 лет",
    level: "prerequisite",
    bullets: [
      "Подготовимся к ВсОШ, перечневым олимпиадам",
      "Разберём задачи любой сложности",
      "Поможем пройти путь от отбора до финала",
    ],
  },
  {
    id: "ai",
    titleLines: ["нейросети и", "искусственный интеллект"],
    age: "12–17 лет",
    level: "beginner",
    bullets: [
      "Познакомим с работой с нейросетями",
      "Покажем, как тренировать модели",
      "Создадим собственные ИИ-проекты",
    ],
  },
  {
    id: "games",
    titleLines: ["создание", "3D игр"],
    age: "10–17 лет",
    level: "beginner",
    bullets: [
      "Освоим редактор Unreal Engine",
      "Разберём основы геймдизайна",
      "Соберем собственные 3D игры",
    ],
  },
] as const;
const courseLevelLabels = {
  beginner: "с нуля",
  prerequisite: "нужна база",
} as const;

const steps = [
  [
    "Индивидуальные занятия",
    "Ребёнок занимается с преподавателем один на один и пишет код в своём темпе. На уроке они разбирают сложные задачи и ищут ошибки в решении",
  ],
  [
    "Пошаговое обучение",
    "Ребёнок шаг за шагом осваивает основы программирования и применяет знания в первом проекте. Например, создаёт сайт или 3D-игру",
  ],
  [
    "Регулярные домашние задания",
    "На уроке ребёнок разбирает новую тему с преподавателем, а дома закрепляет знания на практике. Задания он выполняет на образовательной платформе",
  ],
  [
    "Онлайн-формат занятий",
    "Не нужно тратить время на дорогу. Занятия проходят онлайн с преподавателем, ваш ребёнок может учиться прямо из дома",
  ],
  [
    "Учитесь, когда удобно",
    "Ребёнок может заниматься в любое удобное для него время, а преподаватель подстроится под его расписание",
  ],
  [
    "Отслеживание успеваемости",
    "Собираем обратную связь от преподавателей об успеваемости ребёнка и регулярно делимся результатами с родителями",
  ],
];

const subscriptionBenefits = [
  {
    Icon: WalletCards,
    title: "Без банковских кредитов",
    description: "Можно платить частями напрямую школе, без скрытых условий",
  },
  {
    Icon: Layers,
    title: "На любые курсы школы",
    description: "Ребёнок может пробовать разные направления и заниматься тем, что ему интересно",
  },
  {
    Icon: UsersRound,
    title: "Один абонемент на нескольких детей",
    description: "Дети из одной семьи могут выбрать разные курсы и заниматься с разной частотой",
  },
  {
    Icon: CalendarOff,
    title: "Без срока действия",
    description: "Занятия не сгорают, поэтому можно учиться в своём темпе и делать перерывы",
  },
];

function subscribeViewport(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}
function viewport() {
  return window.innerWidth;
}
function serverViewport() {
  return 1440;
}

export default function SchoolPage() {
  const width = useSyncExternalStore(
    subscribeViewport,
    viewport,
    serverViewport,
  );
  const isMobile = width < 768;
  const scale = getLandingScale(width, isMobile ? 390 : 1440, isMobile);
  const [menuOpen, setMenuOpen] = useState(false);
  const shell = useRef<HTMLDivElement>(null);
  useEffect(() => {
    shell.current?.setAttribute("data-course-hydrated", "");
  }, []);
  const [application, setApplication] = useState({
    title: "",
    description: defaultApplicationDescription,
    open: false,
  });
  const applicationTrigger = useRef<HTMLElement | null>(null);
  const openApplication = (title: string, description = defaultApplicationDescription) => {
    applicationTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setApplication({ title, description, open: true });
  };
  const closeApplication = () => setApplication((current) => ({ ...current, open: false }));
  const carousel = useRef<HTMLDivElement>(null);
  const scrollReviews = (direction: -1 | 1) => {
    const track = carousel.current;
    const first = track?.children[0];
    const second = track?.children[1];
    if (!track || !first || !second) return;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  };
  const handleHeader = (event: MouseEvent<HTMLElement>) => {
    if (event.defaultPrevented) return;
    const target = event.target as HTMLElement;
    if (target.closest("[data-mobile-menu-toggle]")) setMenuOpen(true);
    const link = target.closest<HTMLAnchorElement>("a");
    if (link?.getAttribute("href") === "/application") {
      event.preventDefault();
      openApplication("Подобрать курс для ребёнка");
    }
    if (link?.dataset.mainNav === "children") {
      event.preventDefault();
      document
        .getElementById("professions")
        ?.scrollIntoView({ behavior: "smooth" });
    }
  };
  return (
    <div className={styles.page} ref={shell} data-paint-scheduled-shell="">
      <div className={`${styles.header} ${styles.schoolHeader}`}>
        <SiteHeader
          childrenActive
          childrenHref="/children"
          childrenLinks={childrenCourseLinks}
          mobileApplicationHref="/application"
          renderBoth
          isMobile={isMobile}
          mobileMenuOpen={menuOpen}
          scale={scale}
          onClickCapture={handleHeader}
        />
      </div>
      <main id="school-main" className={styles.schoolMain}>
        <section className={styles.hero}>
          <div className={`${styles.container} ${styles.heroInner}`}>
            <div className={styles.heroText}>
              <span className={styles.age}>для детей от 9 до 17 лет</span>
              <h1>
                <span className={styles.heroTitleLead}>Курсы</span>{" "}
                <span className={styles.heroTitleSubject}>программирования</span>{" "}
                <strong>для детей</strong>
              </h1>
            </div>
            <ul className={styles.heroBenefits} role="list">
              {[
                { text: "Индивидуальные занятия с преподавателем", Icon: UserRound },
                { text: "Развиваем навыки программирования", Icon: Laptop },
                { text: "Подстроимся под расписание ребёнка", Icon: CalendarDays },
              ].map(({ text, Icon }) => (
                <li key={text}>
                  <span className={styles.heroBenefitIcon}><Icon aria-hidden="true" size={23} /></span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <button
              className={`${styles.button} ${styles.heroCta}`}
              type="button"
              data-site-trial aria-haspopup="dialog"
            >
              <span>записаться на бесплатное занятие</span>
              <CtaArrow />
            </button>
            <picture className={styles.heroPicture} data-course-first-paint="">
              <source media={mobileHeroMedia} type="image/avif" srcSet={mobileHeroPhoto.avif} sizes={mobileHeroPhoto.sizes} />
              <source type="image/avif" srcSet={heroPhoto.avif} sizes={heroPhoto.sizes} />
              <source media={mobileHeroMedia} srcSet={mobileHeroPhoto.webp} />
              <img
                src={heroPhoto.webp}
                alt="Ученик ИННОПРОГ занимается программированием за ноутбуком"
                width={960}
                height={720}
                fetchPriority="high"
              />
            </picture>
          </div>
        </section>
        <section className={styles.future}>
          <div className={styles.container}>
            <h2>Будьте спокойны за будущее вашего ребёнка</h2>
            <div className={styles.futureGrid}>
              {([
                [
                  "Поступление в ВУЗ",
                  <>
                    <span className={styles.futureAdmissionLead}>Подготовим к поступлению в ВУЗ</span>
                    <br />
                    <span className={styles.futureAdmissionDirection}>по ИТ-направлению</span>
                  </>,
                  a["future-2"],
                  GraduationCap,
                ],
                [
                  "ИТ-специальность",
                  "Ребёнок попробует себя в роли разработчика и напишет код для своего проекта",
                  a["future-3"],
                  CodeXml,
                ],
                [
                  "Участие в олимпиадах",
                  "При подготовке к олимпиадам по информатике научим сравнивать разные алгоритмы решения задач",
                  a["future-1"],
                  Trophy,
                ],
              ] as const).map(([title, text, image, Icon]) => (
                <article key={title}>
                  <header>
                    <h3><Icon aria-hidden="true" size={22} />{title}</h3>
                    <p>{text}</p>
                  </header>
                  <NearViewportImage
                    loading="lazy"
                    decoding="async"
                    fetchPriority="low"
                    src={image}
                    srcSet={`${image.replace(".webp", "-480.webp")} 480w, ${image.replace(".webp", "-720.webp")} 720w, ${image} 800w`}
                    sizes="(max-width: 767px) min(440px, calc(100vw - 32px)), 30vw"
                    alt=""
                    width={800}
                    height={720}
                  />
                </article>
              ))}
            </div>
          </div>
        </section>
        <section id="professions" className={styles.guide} aria-labelledby="interests-heading">
          <div className={styles.container}>
            <div className={styles.guidePanel}>
              <h2 id="interests-heading">Что хочет попробовать <span>ваш ребёнок?</span></h2>
              <nav className={styles.interests} aria-labelledby="interests-heading">
                {interests.map(([id, label, Icon]) => (
                  <a key={id} href={id === "exam" ? "#exam" : childrenCoursePaths[id]}>
                    <Icon aria-hidden="true" size={28} strokeWidth={1.8} />
                    <span>{label}<small>{courses.find(course => course.id === id)?.age}</small></span>
                    <ArrowUpRight aria-hidden="true" size={21} />
                  </a>
                ))}
              </nav>
            </div>
          </div>
        </section>
        <section className={styles.catalog} aria-labelledby="catalog-heading">
          <div className={styles.container}>
            <header className={styles.catalogHeader}>
              <h2 id="catalog-heading">Курсы программирования для школьников</h2>
              <p>Обучение программированию для детей и подростков проходит онлайн. Выберите курс по возрасту и интересам ребёнка</p>
            </header>
            <div className={styles.courseGrid}>
              {courses.map(({ id, titleLines, age, level, bullets }) => (
                <article className={styles.course} key={id} id={id}>
                  <div className={styles.courseContent}>
                    <div className={styles.courseMeta}>
                      <div className={styles.courseBadges}>
                        <span className={styles.age}>{age}</span>
                        <span className={styles.age}>{courseLevelLabels[level]}</span>
                      </div>
                      <h3>
                        {titleLines[0]}<br />
                        <span className={id === "ai" ? styles.aiTitleSecondLine : undefined}>
                          {titleLines[1]}
                        </span>
                      </h3>
                      <ul>
                        {bullets.map((text) => (
                          <li key={text}>{text}</li>
                        ))}
                      </ul>
                      <NearViewportImage
                        className={styles.courseIcon}
                        src={`/children/school/catalog-icon-${id}.webp`}
                        alt=""
                        width={240}
                        height={360}
                        loading="lazy"
                        decoding="async"
                        fetchPriority="low"
                      />
                    </div>
                    {id === "exam" ? (
                      <div className={styles.examLinks}>
                        <Link className={`${styles.button} ${styles.detailLink}`} href={childrenCoursePaths.oge}>
                          подробнее об ОГЭ
                          <CtaArrow />
                        </Link>
                        <Link className={`${styles.button} ${styles.detailLink}`} href={childrenCoursePaths.ege}>
                          подробнее о ЕГЭ
                          <CtaArrow />
                        </Link>
                      </div>
                    ) : (
                      <Link
                        className={`${styles.button} ${styles.detailLink}`}
                        href={childrenCoursePaths[id]}
                      >
                        подробнее
                        <span className={styles.srOnly}>
                          {" "}
                          о курсе «{titleLines.join(" ")}»
                        </span>
                        <CtaArrow />
                      </Link>
                    )}
                  </div>
                </article>
              ))}
              <article className={`${styles.course} ${styles.courseAdvice}`}>
                <div className={styles.courseAdviceCopy}>
                  <h3>Не знаете, что выбрать?</h3>
                  <p>Запишитесь на бесплатный пробный урок. Подберём курс по уровню ребёнка</p>
                </div>
                <button
                  type="button"
                  className={`${styles.button} ${styles.detailLink} ${styles.courseAdviceButton}`}
                  data-site-trial
                  data-application-purpose="course-selection"
                  aria-haspopup="dialog"
                >
                  подобрать курс
                  <CtaArrow />
                </button>
              </article>
            </div>
            <section className={styles.courseGuide}>
              <h2>Как выбрать курс для ребёнка</h2>
              <p>С 9 лет можно изучать Python или создавать сайты с нуля. На занятиях по созданию сайтов школьники делают страницы, добавляют анимацию и собирают три работы для портфолио</p>
              <p>Если ребёнку интересно, как работают игры со словами, можно начать с викторины на Python. Сначала школьник пишет код, который выводит вопрос на экран и принимает ответ игрока. Затем добавляет команды для сравнения ответов и подсчёта очков. На примере одной игры он разбирается в логике программы и учится работать с текстовыми данными</p>
              <p>С 10 лет можно создавать 3D-игры в Unreal Engine. На занятиях дети знакомятся с основами геймдизайна и осваивают редактор. С 12 лет можно изучать нейросети и тренировать модели на данных</p>
              <p>Школьникам от 12 лет, которые уже владеют основами программирования, подойдёт олимпиадный курс. На нём дети разбирают алгоритмы и решают задачи для подготовки к ВсОШ и перечневым олимпиадам</p>
              <p>Если ребёнок планирует сдавать информатику, в 9 классе ему подойдёт курс по ОГЭ, а в 11 классе можно записаться на курс по ЕГЭ. На занятиях школьники разбирают задания на логику и алгоритмы, решают пробный вариант и находят ошибки</p>
              <p>Если ребёнок пока не определился, начните с бесплатного вводного урока. Вместе с преподавателем школьник создаст свой первый мини-проект. По результатам урока преподаватель поможет подобрать направление и программу обучения с учётом возраста, опыта и интересов ребёнка</p>
            </section>
            <p className={styles.realSkills}>
              Мы не обучаем Scratch, Roblox и Minecraft, так как наш курс
              сосредоточен на обучении детей{" "}
              <strong>реальным ИТ-навыкам</strong>
            </p>
          </div>
        </section>
        <section className={styles.certificate} id="certificate">
          <div className={styles.container}>
            <div>
              <h2>
                после обучения ваш ребёнок получит <mark>диплом</mark> об
                успешном окончании ИТ-курса
              </h2>
              <a href="/license">№ Л035-01272-16/01064358</a>
            </div>
            <img
              loading="lazy" decoding="async"
              src={a.certificate}
              alt="Образец диплома ИННОПРОГ об успешном окончании курса"
              width={1020}
              height={840}
            />
          </div>
        </section>
        <section
          className={`${styles.container} ${styles.subscription}`}
          id="subscriptions"
          aria-labelledby="children-subscription-title"
        >
          <div className={styles.subscriptionIntro}>
            <span className={styles.subscriptionLabel}>гибкая оплата</span>
            <h2 id="children-subscription-title">
              Оплата <span>абонементами</span>
            </h2>
            <p>
              Выберите пакет от 4 до 96 занятий и платите в удобном темпе.
              <br />
              На большие пакеты действуют скидки
            </p>
          </div>
          <div className={styles.subscriptionDetails}>
            <h3>Как это работает</h3>
            <ul role="list">
              {subscriptionBenefits.map(({ Icon, title, description }) => (
                <li key={title}>
                  <span className={styles.subscriptionIcon} aria-hidden="true">
                    <Icon size={22} strokeWidth={1.75} />
                  </span>
                  <div>
                    <h4>{title}</h4>
                    <p>{description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.subscriptionAction}>
            <p>Оставьте заявку, и мы рассчитаем стоимость по телефону</p>
            <button
              className={styles.button}
              type="button"
              onClick={() => openApplication(
                "Рассчитать стоимость обучения",
                "Оставьте заявку, и мы подберём абонемент и рассчитаем стоимость по телефону",
              )}
            >
              Рассчитать стоимость
            </button>
          </div>
        </section>
        <SchoolComparison className={styles.container} />
        <div className={styles.waveArea}>
          <section
            className={`${styles.container} ${styles.section}`}
            id="training"
          >
            <h2>Как проходит обучение</h2>
            <div className={styles.steps}>
              {steps.map(([title, text], i) => (
                <article
                  key={title}
                  className={`${styles.step} ${i === 0 ? styles.mainStep : ""}`}
                >
                  <span className={styles.stepNumber}>{i + 1}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  {i === 0 ? (
                    <LazyAutoplayVideo className={styles.lessonVideo} {...a.lesson} deferPoster />
                  ) : null}
                </article>
              ))}
            </div>
          </section>
          <ChildrenTeachers className={styles.container} />
        </div>
        <ChildrenCourseBenefits
          className={styles.container}
          opensDialog
          teacherDescription="Дети работают над проектами с действующими ИТ-специалистами. Например, на курсе создания игр ребёнок собирает игровой уровень и проверяет, как начисляются очки"
        />
        <section
          className={`${styles.container} ${styles.section} ${styles.innopolis}`}
          id="innopolis"
        >
          <h2>Мы из Иннополиса</h2>
          <div className={styles.innopolisGrid}>
            <img
              className={styles.innopolisPhoto}
              src={a.innopolis}
              alt="Здание Иннополиса"
              loading="lazy" decoding="async"
              width={600}
              height={330}
            />
            <div>
              <p>
                Наше сотрудничество с Иннополисом базируется на реализации
                эффективного образовательного процесса{" "}
                <strong>ИННОПРОГ</strong>
              </p>
              <p>
                Совместные усилия дают возможность для развития образовательной
                платформы и её методических материалов, а также использования
                современных методов обучения
              </p>
              <div className={styles.partnerLogos}>
                <img
                  src={a["innoprog-logo"]}
                  alt="ИННОПРОГ Education"
                  width={200}
                  height={65}
                  loading="lazy" decoding="async"
                />
                <img
                  src={a["innopolis-logo"]}
                  alt="ОЭЗ Иннополис"
                  width={220}
                  height={70}
                  loading="lazy" decoding="async"
                />
              </div>
            </div>
          </div>
        </section>
        <section
          className={`${styles.container} ${styles.section}`}
          id="reviews"
        >
          <ChildrenTrialIntro />
          <div className={styles.reviews} ref={carousel}>
            {data.reviews.map((item, i) => (
              <article key={item.name}>
                <div className={styles.reviewPhoto}>
                  <img
                    src={item.image}
                    alt={item.name}
                    width={380}
                    height={220}
                    loading="lazy" decoding="async"
                  />
                  <span>{item.course}</span>
                </div>
                <h3>{item.name}</h3>
                <p>{item.text.slice(0, 185)}…</p>
                <Link
                  className={`${styles.button} ${styles.detailLink}`}
                  href={`/children/stories/${["amir", "eldar", "almaz"][i]}`}
                >
                  подробнее<span className={styles.srOnly}> — {item.name}</span>
                  <CtaArrow />
                </Link>
              </article>
            ))}
          </div>
          <div className={styles.arrows}>
            <button type="button" aria-label="Предыдущий отзыв" onClick={() => scrollReviews(-1)}>
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 16.65 16.64" fill="none">
                <path d={mobileHomePaths.p2b850d80} stroke="currentColor" />
              </svg>
            </button>
            <button type="button" aria-label="Следующий отзыв" onClick={() => scrollReviews(1)}>
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 16.65 16.64" fill="none">
                <path d={mobileHomePaths.p2b850d80} stroke="currentColor" />
              </svg>
            </button>
          </div>
        </section>
        <ChildrenFaq
          id="faq"
          className={`${styles.container} ${styles.section}`}
          items={faqItems}
        />
        <section
          className={`${styles.container} ${styles.section} ${styles.trial}`}
        >
          <div>
            <h2>За 45 минут вводного урока</h2>
            <ul>
              {([
                ["Создадим", "мини-проект на первом занятии вместе с ребёнком", CodeXml],
                ["Разберём", "логику программирования и базовые алгоритмы", Workflow],
                [
                  "Определим",
                  "направление в ИТ, к которому есть интерес у ребёнка",
                  Compass,
                ],
                ["Дадим", "необходимые навыки для дальнейшего развития в ИТ", Layers],
              ] as const).map(([verb, text, Icon]) => (
                <li key={verb}>
                  <Icon aria-hidden="true" size={24} strokeWidth={1.7} />
                  <span><strong>{verb}</strong> {text}</span>
                </li>
              ))}
            </ul>
            <button
              className={`${styles.button} ${styles.heroCta}`}
              type="button"
              data-site-trial aria-haspopup="dialog"
            >
              <span>записаться на бесплатное занятие</span>
              <CtaArrow />
            </button>
          </div>
          <img
            className={styles.trialPhoto}
            src={a.trial}
            alt="Школьник пишет код на Python во время онлайн-занятия с преподавателем"
            width={1448}
            height={1086}
            loading="lazy" decoding="async"
          />
        </section>
        <section className={styles.pricing} id="tariff">
          <div className={styles.container}>
            <aside className={styles.priceCard} aria-labelledby="children-price-title">
              <div className={styles.price}>
                <h3 id="children-price-title">Стоимость обучения</h3>
                <span className={styles.discount}>−{childrenLessonPrice.discount}%</span>
                <del>{childrenLessonPrice.regularLabel}&nbsp;руб</del>
                <p><span>от</span> {childrenLessonPrice.startingLabel} <span>руб за занятие</span></p>
                <small className={styles.pricePaymentNote}>{childrenPaymentNote}</small>
              </div>
              <ul className={styles.priceBenefits}>
                <li>
                  онлайн-занятия <b>1&nbsp;на&nbsp;1</b> с опытными преподавателями
                </li>
                <li>
                  погружение ребёнка в <b>ИТ-профессию</b>
                </li>
              </ul>
              <div className={styles.taxBenefit}>
                <h4>налоговый вычет</h4>
                <p className={styles.taxReturn}>
                  <b>13%</b> <span>от стоимости обучения</span>
                </p>
                <p>вычет можно оформить после окончания курса</p>
              </div>
            </aside>
            <div className={styles.applicationCard} id="application">
              <h2>Заявка на обучение</h2>
              <p>Для записи на курс программирования оставьте заявку. Мы свяжемся с вами в удобное время и поможем выбрать направление по возрасту, интересам и опыту ребёнка</p>
              <LeadForm />
            </div>
          </div>
        </section>
      </main>
      <div className={styles.footerJoin}>
        <ResponsiveSiteFooter applicationHref="#application" />
      </div>
      <ChildrenMobileMenu open={menuOpen} onOpenChange={setMenuOpen} onApplication={() => openApplication("Подобрать курс для ребёнка")} />
      <ChildrenApplicationDialog
        open={application.open}
        title={application.title}
        description={application.description}
        trigger={applicationTrigger.current}
        onClose={closeApplication}
      />
    </div>
  );
}
