import { previewPrefix } from "../../preview";
import Link from "next/link";
import {
  BookOpen, Box, BrainCircuit, ChevronRight, ClipboardCheck, Code2, Database,
  Gamepad2, GitBranch, Layers3, MonitorSmartphone, PanelsTopLeft, Puzzle,
  Send, Sparkles, Table2, Timer, Trophy, type LucideIcon,
} from "lucide-react";
import schoolData from "../school/source-data.json";
import school from "../school/school.module.css";
import { storySlugs } from "../stories/story-data";
import type { ChildrenCourse } from "./course-data";
import { childrenCoursePaths, childrenExamSlugs } from "./course-paths";
import CourseArrow from "./CourseArrow";
import styles from "./course.module.css";

const tutorFormat = ["онлайн", "один на один", "45–60 минут"];
const format = ["онлайн", "1 на 1 с преподавателем", "гибкий график"];
const photoSizes = "(max-width: 767px) calc(100vw - 64px), (max-width: 1100px) 42vw, min(540px, 42vw)";
const stickerPositions = [
  styles.stickerTopLeft,
  styles.stickerBottomLeft,
  styles.stickerTopRight,
  styles.stickerBottomRight,
];
type Sticker = readonly [label: string, icon: LucideIcon];
type Stickers = readonly [Sticker, Sticker, Sticker, Sticker];

const stickersByDirection: Record<Exclude<ChildrenCourse["asset"], "exam">, Stickers> = {
  tutor: [["Логика", BrainCircuit], ["Таблицы", Table2], ["Python", Code2], ["ОГЭ и ЕГЭ", BookOpen]],
  python: [["Python", Code2], ["Свои\nпроекты", PanelsTopLeft], ["Telegram-боты", Send], ["Алгоритмы", GitBranch]],
  web: [["HTML и CSS", Code2], ["Свои сайты", PanelsTopLeft], ["JavaScript", Code2], ["Адаптив", MonitorSmartphone]],
  olympiad: [["Алгоритмы", GitBranch], ["Структуры\nданных", Database], ["Олимпиады", Trophy], ["Контесты", Timer]],
  ai: [["Нейросети", BrainCircuit], ["Данные", Database], ["Python", Code2], ["ИИ-проекты", Sparkles]],
  games: [["3D-игры", Gamepad2], ["Игровые\nуровни", Box], ["Unreal\nEngine", Layers3], ["Механики", Puzzle]],
};

const photos = {
  almaz: { source: "python-hero-laptop-v1", height: 817, alt: "Алмаз за ноутбуком" },
  eldar: { source: "eldar-course-hero-v1", height: 815, alt: "Эльдар за ноутбуком" },
  amir: { source: "amir-course-hero-v1", height: 747, alt: "Амир за ноутбуком" },
} as const;

const coursePhotos: Partial<Record<string, {
  source: string;
  height: number;
  alt: string;
  caption: string;
}>> = {
  "repetitor-po-informatike": { source: "tutor/hero-v1", height: 747, alt: "Школьник разбирает задачу за ноутбуком и записывает решение в тетрадь", caption: "" },
  "neural-networks": { source: "ai-course-hero-v1", height: 747, alt: "Карим за ноутбуком", caption: "Карим, 14 лет" },
  "web-development": { source: "alex-course-hero-v1", height: 630, alt: "Алекс за ноутбуком", caption: "Алекс, 9 лет" },
  [childrenExamSlugs.oge]: { source: "sofa-course-hero-v1", height: 631, alt: "Софа за ноутбуком", caption: "Софа, 15 лет" },
  [childrenExamSlugs.ege]: { source: "dima-course-hero-v1", height: 632, alt: "Дима за ноутбуком", caption: "Дима, 17 лет" },
};

const subjects = {
  tutor: <span className={styles.titleHighlight}>информатике</span>,
  python: <>программированию на <span className={styles.titleHighlight}>Python</span></>,
  web: <>созданию <span className={styles.titleHighlight}>сайтов</span> с нуля</>,
  olympiad: <><span className={styles.titleHighlight}>олимпиадному</span> программированию</>,
  ai: <><span className={styles.titleHighlight}>нейросетям</span>{" "}<span className={styles.titleSubject}>и искусственному интеллекту</span></>,
  games: <>созданию <span className={styles.titleHighlight}>3D-игр</span></>,
} satisfies Record<Exclude<ChildrenCourse["asset"], "exam">, React.ReactNode>;

const studentByDirection: Partial<Record<ChildrenCourse["asset"], keyof typeof photos>> = {
  games: "eldar",
  olympiad: "amir",
};

export default function ChildrenCourseHero({
  course,
  applicationCourse,
}: {
  course: ChildrenCourse;
  applicationCourse: string;
}) {
  const isTutor = course.asset === "tutor";
  const student = studentByDirection[course.asset] ?? "almaz";
  const coursePhoto = coursePhotos[course.slug];
  const { source, height, alt } = coursePhoto ?? photos[student];
  const caption = coursePhoto?.caption ?? schoolData.reviews[storySlugs.indexOf(student)].name;
  const folder = `${isTutor ? previewPrefix : ""}/children/school`;
  const photo = `${folder}/${source}.webp`;
  const fallbackSrcSet = `${folder}/${source}-560.webp 560w, ${photo} 1120w`;
  const versionedPhoto = source.replace(/-v1$/, "-v2");
  const avifSrcSet = [560, 824, 1120]
    .map((width) => `${folder}/${versionedPhoto}-${width}.avif ${width}w`)
    .join(", ");
  const stickers: Stickers = course.asset === "exam"
    ? [[course.exam ?? "ОГЭ и ЕГЭ", BookOpen], ["Таблицы", Table2], ["Код", Code2], ["Пробные\nварианты", ClipboardCheck]]
    : stickersByDirection[course.asset];

  return (
    <section className={styles.hero}>
      <link rel="preload" as="image" data-first-paint-preload="" type="image/avif" imageSrcSet={avifSrcSet} imageSizes={photoSizes} media="(width < 768px)" fetchPriority="high" />
      <div className={school.container}>
        <nav className={styles.breadcrumb} aria-label="Хлебные крошки">
          <Link href="/children" prefetch={false}>Для детей</Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{course.exam ? `Информатика для ${course.exam}` : course.title}</span>
        </nav>
        <span className={school.age}>{isTutor ? "для школьников" : "курс для детей"} {course.age}</span>
        <h1 className={course.asset === "olympiad" || course.asset === "ai" ? styles.longTitle : styles.courseTitle}>
          {isTutor ? "Репетитор по" : "Обучение детей"}{" "}
          <span className={course.asset === "ai" || isTutor ? undefined : styles.titleSubject}>
            {course.asset === "exam"
              ? <>информатике для <span className={styles.titleHighlight}>{course.exam}</span></>
              : subjects[course.asset]}
          </span>
        </h1>
        <div className={styles.heroCard}>
          <div>
            <ul className={styles.heroFacts} aria-label="Формат курса">
              {(isTutor ? tutorFormat : format).map((label) => <li key={label} className={school.age}>{label}</li>)}
            </ul>
            <p>{course.lead.replace(/\.$/, "")}</p>
            <div className={styles.heroActions}>
              <a className={`${school.button} ${styles.cta}`} href="#application" data-site-trial data-child-course-trial data-application-course={applicationCourse} aria-haspopup="dialog">
                записаться на бесплатное занятие <CourseArrow />
              </a>
              {isTutor && (
                <>
                  <a className={`${school.button} ${styles.cta}`} href={childrenCoursePaths.oge}>
                    <span>подготовка <span className={styles.examName}>к ОГЭ</span></span> <CourseArrow />
                  </a>
                  <a className={`${school.button} ${styles.cta}`} href={childrenCoursePaths.ege}>
                    <span>подготовка <span className={styles.examName}>к ЕГЭ</span></span> <CourseArrow />
                  </a>
                </>
              )}
            </div>
            <a className={styles.license} href="/license">
              Образовательная лицензия № Л035-01272-16/01064358
            </a>
          </div>
          <figure className={styles.heroPhoto}>
            <div className={course.asset === "ai" ? `${styles.heroArtwork} ${styles.aiArtwork}` : styles.heroArtwork}>
              <picture data-course-first-paint="">
                <source type="image/avif" srcSet={avifSrcSet} sizes={photoSizes} />
                <img
                  src={photo}
                  srcSet={fallbackSrcSet}
                  sizes={photoSizes}
                  alt={alt}
                  width={1120}
                  height={height}
                  fetchPriority="high"
                />
              </picture>
              <ul className={styles.heroStickers} aria-hidden="true">
                {stickers.map(([label, Icon], index) => (
                  <li className={stickerPositions[index]} key={label}><Icon /><span>{label}</span></li>
                ))}
              </ul>
            </div>
            {caption && <figcaption className={styles.heroCaption}>{caption}</figcaption>}
          </figure>
        </div>
      </div>
    </section>
  );
}
