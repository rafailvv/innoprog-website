import { coursePath, courses } from "./free-courses/catalog";
import type { MetadataRoute } from "next";
import { FREE_COURSES_LINK, STUDENT_STORIES_LINK } from "./courseNavigation";
import { BLOG_ARTICLES, articleModifiedAt } from "./blog/data";
import { REVIEW_ROUTE_TO_KEY, SITE_URL } from "./seo";
import { childrenCoursePaths } from "./children/courses/course-paths";
import { courseTariffHref, courseTariffKeys } from "../imports/shared/standardCoursePricing";

const SEO_UPDATED_AT = new Date("2026-10-14T00:00:00.000Z");
// Dates represent substantial published changes, not the time of a request/build.
const PAGE_UPDATED_AT: Readonly<Record<string, string>> = {
  ...Object.fromEntries(courseTariffKeys.map((course) => [courseTariffHref(course), "2026-12-11"])),
  "/tariffs": "2026-12-03",
  "/blog": BLOG_ARTICLES.map((article) => article.updatedAt ?? article.publishedAt).sort().at(-1)!,
  ...Object.fromEntries(BLOG_ARTICLES.map((article) => [`/blog/${article.slug}`, articleModifiedAt(article)])),
  [FREE_COURSES_LINK.href]: "2026-12-12",
  ...Object.fromEntries(courses.map(({ slug }) => [coursePath(slug), "2026-12-12"])),
  [STUDENT_STORIES_LINK.href]: "2026-12-11",
  "/": "2026-10-19", "/python-course": "2026-10-19",
  "/data-science-course": "2026-10-19", "/frontend-developer-course": "2026-10-19",
  "/data-analyst-course": "2026-10-19", "/cpp-developer-course": "2026-10-15",
  "/mobile-developer-course": "2026-10-15", "/unreal-engine-course": "2026-10-15",
  "/java-developer-course": "2026-10-15", "/ml-engineer-course": "2026-10-15",
  "/children": "2026-10-19",
  "/children/courses/python": "2026-10-19",
  "/children/courses/web-development": "2026-10-19",
  [childrenCoursePaths.exam]: "2026-12-02",
  [childrenCoursePaths.oge]: "2026-12-02",
  [childrenCoursePaths.ege]: "2026-12-02",
  "/children/courses/olympiad-programming": "2026-10-19",
  "/children/courses/neural-networks": "2026-10-19",
  "/children/courses/game-development": "2026-10-19",
};

const baseRoutes = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: FREE_COURSES_LINK.href, changeFrequency: "monthly", priority: 0.8 },
  { path: "/python-course", changeFrequency: "weekly", priority: 0.9 },
  { path: "/data-science-course", changeFrequency: "weekly", priority: 0.9 },
  {
    path: "/frontend-developer-course",
    changeFrequency: "weekly",
    priority: 0.9,
  },
  { path: "/data-analyst-course", changeFrequency: "weekly", priority: 0.9 },
  { path: "/cpp-developer-course", changeFrequency: "weekly", priority: 0.9 },
  {
    path: "/mobile-developer-course",
    changeFrequency: "weekly",
    priority: 0.9,
  },
  { path: "/unreal-engine-course", changeFrequency: "weekly", priority: 0.9 },
  { path: "/java-developer-course", changeFrequency: "weekly", priority: 0.9 },
  { path: "/ml-engineer-course", changeFrequency: "weekly", priority: 0.9 },
  { path: "/tariffs", changeFrequency: "monthly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.7 },
  { path: "/contacts", changeFrequency: "monthly", priority: 0.7 },
  { path: "/reviews", changeFrequency: "monthly", priority: 0.75 },
  { path: STUDENT_STORIES_LINK.href, changeFrequency: "monthly", priority: 0.75 },
] as const;

const routes = [
  ...baseRoutes,
  ...courses.map(({ slug }) => ({ path: coursePath(slug), changeFrequency: "monthly" as const, priority: 0.8 })),
  ...courseTariffKeys.map((course) => ({
    path: courseTariffHref(course), changeFrequency: "monthly" as const, priority: 0.75,
  })),
  { path: "/blog", changeFrequency: "weekly" as const, priority: 0.75 },
  ...BLOG_ARTICLES.map((article) => ({ path: `/blog/${article.slug}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  {
    path: "/children",
    changeFrequency: "weekly" as const,
    priority: 0.85,
  },
  ...Object.values(childrenCoursePaths).map((path) => ({
    path,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  })),
  ...["amir", "eldar", "almaz"].map((slug) => ({
    path: `/children/stories/${slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.65,
  })),
  ...Object.keys(REVIEW_ROUTE_TO_KEY).map((story) => ({
    path: `/reviews/${story}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })),
];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: PAGE_UPDATED_AT[route.path]
      ? new Date(`${PAGE_UPDATED_AT[route.path]}T00:00:00.000Z`)
      : SEO_UPDATED_AT,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
