import { ANALYTICS_START_COURSE, DATA_SCIENCE_START_COURSE, PYTHON_START_COURSE, SQL_START_COURSE } from "../freeCourse";
import { FREE_COURSES_LINK } from "../courseNavigation";

const catalog = [
  { slug: "python-start", ...PYTHON_START_COURSE },
  { slug: "analytics-start", ...ANALYTICS_START_COURSE },
  { slug: "sql-start", ...SQL_START_COURSE },
  { slug: "data-science-start", ...DATA_SCIENCE_START_COURSE },
] as const;

export const courses = catalog.map(course => ({
  ...course,
  artwork: course.slug === "sql-start"
    ? { src: "/free-sql-course-glass.webp", width: 680, height: 507 }
    : { src: `/free-courses/${course.slug}/glass.webp`, width: 570, height: 570,
        srcSet: `/free-courses/${course.slug}/glass-320.webp 320w, /free-courses/${course.slug}/glass.webp 570w`,
        sizes: "(max-width: 767px) 144px, 210px" },
}));

export type CourseSlug = typeof courses[number]["slug"];

export function coursePath(slug: CourseSlug) {
  return `${FREE_COURSES_LINK.href}/${slug}`;
}
