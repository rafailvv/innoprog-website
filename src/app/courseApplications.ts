import { childrenCoursePaths } from "./children/courses/course-paths";

const adultCourseDirections = {
  "/python-course": "python",
  "/cpp-developer-course": "cpp",
  "/data-science-course": "data-science",
  "/data-analyst-course": "data-analyst",
  "/frontend-developer-course": "frontend",
  "/java-developer-course": "java",
  "/ml-engineer-course": "ml-engineer",
  "/mobile-developer-course": "mobile-development",
  "/unreal-engine-course": "unreal-engine",
} as const;

const courseDirectionsByPath = {
  ...adultCourseDirections,
  [childrenCoursePaths.python]: "children-python",
  [childrenCoursePaths.web]: "children-web-development",
  [childrenCoursePaths.exam]: "informatics-exams",
  [childrenCoursePaths.oge]: "oge-informatics",
  [childrenCoursePaths.ege]: "ege-informatics",
  [childrenCoursePaths.olympiad]: "olympiad-programming",
  [childrenCoursePaths.ai]: "neural-networks",
  [childrenCoursePaths.games]: "game-development",
} as const;

export type CourseDirection = typeof courseDirectionsByPath[keyof typeof courseDirectionsByPath];

const courseDirections = new Set<string>(Object.values(courseDirectionsByPath));

export function isCourseDirection(value: string): value is CourseDirection {
  return courseDirections.has(value);
}

export function courseDirectionForPath(pathname: string): CourseDirection | undefined {
  const path = pathname.startsWith("/tariffs/") ? pathname.slice("/tariffs".length) : pathname;
  return Object.hasOwn(courseDirectionsByPath, path)
    ? courseDirectionsByPath[path as keyof typeof courseDirectionsByPath]
    : undefined;
}

export function courseThanksPath(direction: CourseDirection) {
  return `/thanks/${direction}`;
}

export function courseDirectionForThanks(pathname: string): CourseDirection | undefined {
  const match = /^\/thanks\/([^/]+)$/.exec(pathname);
  return match && isCourseDirection(match[1]) ? match[1] : undefined;
}
