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
  const key = course.href === "/children#professions" || course.href === "/children/courses/oge-informatics" || course.href === "/children/courses/olympiad-programming"
    ? null : courses[course.href];
  const catalog = course.href === "/children#professions";
  const art = key && adultMobileCourseArtwork[key];
  return (
    <aside className={styles.courseCta} id="article-course" aria-labelledby="course-title">
      <div className={styles.courseTags}>
        <span>{key || !catalog ? "Онлайн-курс" : "Для детей"}</span>
        <span>{key ? minimumCourseDuration(key) : catalog ? "9–17 лет" : "Для школьников"}</span>
      </div>
      {art ? (
        <picture className={styles.courseArt}>
          <source type="image/avif" srcSet={art.avifSrcSet} sizes="(max-width: 650px) 168px, 360px" />
          <img alt="" loading="lazy" decoding="async" fetchPriority="low" src={art.fallback} />
        </picture>
      ) : <StudyPortrait person="child" className={`${styles.courseArt} ${styles.childArt}`} />}
      <h2 id="course-title">{key ? adultCourseOverviewContent[key].name : catalog ? "Программирование для детей" : course.label}</h2>
      <p>{course.description}</p>
      <Link prefetch={false} className={styles.primaryLink} href={course.href} aria-labelledby="course-action course-title">
        <span id="course-action">{catalog ? "Выбрать курс" : "Смотреть курс"}</span> <BlogArrow />
      </Link>
    </aside>
  );
}
