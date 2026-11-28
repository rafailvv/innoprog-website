import { notFound } from "next/navigation";
import { mikhailMobilePortrait } from "../mikhailHero";
import App, { type AppInitialRoute } from "../../App";
import {
  REVIEW_META,
  REVIEW_ROUTE_TO_KEY,
  JsonLd,
  breadcrumbJsonLd,
  reviewStoryJsonLd,
  webPageJsonLd,
  type ReviewRoute,
  createPageMetadata,
} from "../../seo";

function isReviewRoute(value: string): value is ReviewRoute {
  return Object.prototype.hasOwnProperty.call(REVIEW_ROUTE_TO_KEY, value);
}

export function generateStaticParams() {
  return Object.keys(REVIEW_ROUTE_TO_KEY).map((story) => ({ story }));
}

export async function generateMetadata({ params }: { params: Promise<{ story: string }> }) {
  const { story } = await params;

  if (!isReviewRoute(story)) {
    return {};
  }

  const meta = REVIEW_META[story];

  return createPageMetadata({
    title: meta.title,
    description: meta.description,
    path: `/reviews/${story}`,
    keywords: [`отзыв ${meta.name} ИННОПРОГ`, `история ${meta.name}`, `отзывы ИННОПРОГ`, meta.course],
  });
}

export default async function ReviewPage({ params }: { params: Promise<{ story: string }> }) {
  const { story } = await params;

  if (!isReviewRoute(story)) {
    notFound();
  }

  const route: AppInitialRoute = {
    page: "review",
    story: REVIEW_ROUTE_TO_KEY[story],
  };

  const meta = REVIEW_META[story];
  const path = `/reviews/${story}`;

  return (
    <>
      {story === "mikhail" && (
        <link rel="preload" as="image" type="image/avif" data-first-paint-preload="" imageSrcSet={mikhailMobilePortrait.srcSet} imageSizes={mikhailMobilePortrait.sizes} media="(width < 768px)" fetchPriority="high" />
      )}
      <JsonLd data={reviewStoryJsonLd(story)} />
      <JsonLd data={webPageJsonLd({
        path,
        name: meta.title,
        description: meta.description,
        primaryEntityId: `https://innoprog.ru${path}#review`,
        significantLinks: [meta.coursePath, "/reviews", "/tariffs"],
      })} />
      <JsonLd data={breadcrumbJsonLd([
        { name: "Главная", path: "/" },
        { name: "Отзывы", path: "/reviews" },
        { name: meta.title, path },
      ])} />
      <App initialRoute={route} />
    </>
  );
}
