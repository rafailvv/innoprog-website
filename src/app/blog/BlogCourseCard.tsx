import { StudyPortrait } from "../components/StudyPortrait";
import Link from "next/link";
import { adultMobileCourseArtwork } from "../../imports/courseMobileHeroAssets";
import { adultCourseOverviewContent } from "../../imports/shared/adultCourseOverviewContent";
import { minimumCourseDuration } from "../../imports/shared/standardCoursePricing";
import { BlogArrow } from "./BlogArrow";
import styles from "./blog.module.css";
import type { BlogArticle } from "./types";

const courses = {
  "/frontend-developer-course": "frontend",
  "/ml-engineer-course": "mlEngineer",
  "/data-science-course": "dataScience",
  "/data-analyst-course": "dataAnalyst",
  "/python-course": "python",
} as const;

export function BlogCourseCard({ course }: { course: BlogArticle["course"] }) {
  const key = course.href === "/children#professions" ? null : courses[course.href];
  const art = key && adultMobileCourseArtwork[key];
  return (
    <aside className={styles.courseCta} id="article-course" aria-labelledby="course-title">
      <div className={styles.courseTags}>
        <span>{key ? "Онлайн-курс" : "Для детей"}</span>
        <span>{key ? minimumCourseDuration(key) : "9–17 лет"}</span>
      </div>
      {art ? (
        <picture className={styles.courseArt}>
          <source type="image/avif" srcSet={art.avifSrcSet} sizes="(max-width: 650px) 168px, 360px" />
          <img alt="" loading="lazy" decoding="async" fetchPriority="low" src={art.fallback} />
        </picture>
      ) : <StudyPortrait person="child" className={`${styles.courseArt} ${styles.childArt}`} />}
      <h2 id="course-title">{key ? adultCourseOverviewContent[key].name : "Программирование для детей"}</h2>
      <p>{course.description}</p>
      <Link prefetch={false} className={styles.primaryLink} href={course.href} aria-labelledby="course-action course-title">
        <span id="course-action">{key ? "Смотреть курс" : "Выбрать курс"}</span> <BlogArrow />
      </Link>
    </aside>
  );
}
