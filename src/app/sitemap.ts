import { collections, collectionPath, members } from "./olympiads/collections";
import { catalog, checked, pathFor, type Olympiad } from "./olympiads/catalog";
import { coursePath, courses } from "./free-courses/catalog";
import type { MetadataRoute } from "next";
import { ADULT_COURSE_LINKS, FREE_COURSES_LINK, STUDENT_STORIES_LINK } from "./courseNavigation";
import { BLOG_ARTICLES, articleModifiedAt } from "./blog/data";
import { REVIEW_ROUTE_TO_KEY, SITE_URL } from "./seo";
import { childrenCoursePaths } from "./children/courses/course-paths";
import { courseTariffHref, courseTariffKeys } from "../imports/shared/standardCoursePricing";

const SEO_UPDATED_AT = new Date("2026-10-14T00:00:00.000Z");
// Use a fixed timestamp for substantial updates published on the same day.
// The deployment compares lastmod values, so never use the request or build time.
const searchRevision = "2026-12-12T13:08:00.000Z";
const catalogRevision = "2026-12-12T21:00:00.000Z";
const olympiadRevision = checked > catalogRevision.slice(0, 10) ? checked : catalogRevision;
function latestRevision(items: Olympiad[]) {
  // The editorial day uses Moscow time. A precise timestamp wins on that day.
  const utc = items.reduce((date, item) => item.updated && item.updated > date ? item.updated : date, "");
  if (!utc) return olympiadRevision;
  const day = new Date(Date.parse(utc) + 3 * 3600000).toISOString().slice(0, 10);
  return day >= checked && utc > catalogRevision ? utc : olympiadRevision;
}
const PAGE_UPDATED_AT: Readonly<Record<string, string>> = {
  "/olympiads": latestRevision(catalog),
  ...Object.fromEntries(collections.map(c => [collectionPath(c), latestRevision(members(c))])),
  ...Object.fromEntries(catalog.map(item => [pathFor(item), latestRevision([item])])),
  ...Object.fromEntries(courseTariffKeys.map((course) => [courseTariffHref(course), searchRevision])),
  "/tariffs": "2026-12-12",
  "/blog": BLOG_ARTICLES.map(articleModifiedAt).sort().at(-1)!,
  ...Object.fromEntries(BLOG_ARTICLES.map((article) => [`/blog/${article.slug}`, articleModifiedAt(article)])),
  [FREE_COURSES_LINK.href]: "2026-12-12",
  ...Object.fromEntries(courses.map(({ slug }) => [coursePath(slug), "2026-12-12"])),
  [STUDENT_STORIES_LINK.href]: "2026-12-11",
  "/": "2026-12-12",
  ...Object.fromEntries(ADULT_COURSE_LINKS.map(({ href }) => [href, "2026-12-12"])),
  "/children": "2026-12-12",
  ...Object.fromEntries(Object.values(childrenCoursePaths).map((path) => [path, "2026-12-12"])),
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
  { path: "/olympiads", changeFrequency: "weekly" as const, priority: 0.85 },
  ...collections.map(c => ({ path: collectionPath(c), changeFrequency: "weekly" as const, priority: 0.8 })),
  ...catalog.map(item => ({ path: pathFor(item), changeFrequency: "weekly" as const, priority: 0.7 })),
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
      ? new Date(PAGE_UPDATED_AT[route.path])
      : SEO_UPDATED_AT,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
