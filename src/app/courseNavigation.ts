import { EDUCATION_DISCLOSURE_LABEL, LEGAL_LINKS } from "./legalLinks";
import { childrenCourseLinks } from "./children/courses/course-paths";

export const PYTHON_DIRECTION = { label: "Python-разработчик + ИИ", href: "/python-course" } as const;

export const DATA_SCIENCE_DIRECTION = { label: "Data Science + ИИ", href: "/data-science-course" } as const;
export const FRONTEND_DIRECTION = { label: "Frontend-разработчик + ИИ", href: "/frontend-developer-course" } as const;
export const DATA_ANALYST_DIRECTION = { label: "Data-аналитик + ИИ", href: "/data-analyst-course" } as const;
export const JAVA_DIRECTION = { label: "Java-разработчик + ИИ", href: "/java-developer-course" } as const;
export const ML_ENGINEER_DIRECTION = { label: "ML-инженер + ИИ", href: "/ml-engineer-course" } as const;

export const ADULT_COURSE_LINKS = [
  PYTHON_DIRECTION,
  DATA_SCIENCE_DIRECTION,
  FRONTEND_DIRECTION,
  DATA_ANALYST_DIRECTION,
  { label: "C++ разработчик", href: "/cpp-developer-course" },
  { label: "Мобильный разработчик", href: "/mobile-developer-course" },
  { label: "Unreal Engine", href: "/unreal-engine-course" },
  JAVA_DIRECTION,
  ML_ENGINEER_DIRECTION,
] as const;

export const FREE_COURSES_LINK = { label: "Бесплатные курсы", href: "/free-courses" } as const;

export const ADULT_NAV_LINKS = [...ADULT_COURSE_LINKS, FREE_COURSES_LINK] as const;

export const CHILD_COURSE_LINKS = childrenCourseLinks;

export const CONTACTS_LINK = { label: "Контакты", href: "/contacts" } as const;

export const STUDENT_STORIES_LINK = { label: "Истории учеников", href: "/student-stories" } as const;

export const ABOUT_SITE_LINKS = [
  { label: "Отзывы", href: "/reviews" },
  STUDENT_STORIES_LINK,
  CONTACTS_LINK,
  { label: EDUCATION_DISCLOSURE_LABEL, href: LEGAL_LINKS.educationDisclosure },
  { label: "Блог", href: "/blog" },
] as const;
