import { childrenCoursePaths } from "./children/courses/course-paths";
import { adultCourseLeadEntries, childCourseLeadEntries, type CourseLeadEntry } from "./courseLeadEntries";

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

export const childrenCourseDirections = {
  [childrenCoursePaths.python]: "children-python",
  [childrenCoursePaths.web]: "children-web-development",
  [childrenCoursePaths.exam]: "informatics-exams",
  [childrenCoursePaths.oge]: "oge-informatics",
  [childrenCoursePaths.ege]: "ege-informatics",
  [childrenCoursePaths.olympiad]: "olympiad-programming",
  [childrenCoursePaths.ai]: "neural-networks",
  [childrenCoursePaths.games]: "game-development",
} as const;

const courseDirectionsByPath = { ...adultCourseDirections, ...childrenCourseDirections };

export type CourseDirection = typeof courseDirectionsByPath[keyof typeof courseDirectionsByPath];

export function childrenCoursePathForDirection(direction: CourseDirection) {
  return Object.entries(childrenCourseDirections).find(([, value]) => value === direction)?.[0];
}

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

const adultDirections = new Set<string>(Object.values(adultCourseDirections));

export function isLeadEntryForCourse(direction: CourseDirection, value: string): value is CourseLeadEntry {
  const entries = adultDirections.has(direction) ? adultCourseLeadEntries : childCourseLeadEntries;
  return Object.hasOwn(entries, value);
}

export function courseThanksPath(direction: CourseDirection, entry?: CourseLeadEntry) {
  const coursePath = `/thanks/${direction}`;
  return entry && isLeadEntryForCourse(direction, entry) ? `${coursePath}/${entry}` : coursePath;
}

export function courseDirectionForThanks(pathname: string): CourseDirection | undefined {
  const match = /^\/thanks\/([^/]+)(?:\/([^/]+))?$/.exec(pathname);
  if (!match || !isCourseDirection(match[1])) return;
  return !match[2] || isLeadEntryForCourse(match[1], match[2]) ? match[1] : undefined;
}
