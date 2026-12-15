import { minimumCourseDuration } from "../../imports/shared/standardCoursePricing";
import { AdultMobileCoursePreload } from "../../imports/shared/AdultMobileCourseIntro";
import { unrealEngineDesktopHero } from "../../imports/courseDesktopHeroAssets";
import App from "../App";
import { getCourseFaqItems } from "../../imports/courseDirectionFaqData";
import { UNREAL_ENGINE_COURSE_KEYWORDS } from "../courseKeywords";
import {
  UNREAL_ENGINE_COURSE_OG_IMAGE_PATH,
  JsonLd,
  COURSE_OG_IMAGE_SIZE,
  breadcrumbJsonLd,
  unrealEngineCourseJsonLd,
  createPageMetadata,
  faqPageJsonLd,
  webPageJsonLd,
} from "../seo";

const courseFaqItems = getCourseFaqItems("unreal");

export const metadata = createPageMetadata({
  title:
    "Курс Unreal Engine 5 с нуля — разработка игр на Blueprints | ИННОПРОГ",
  description:
    `Курс Unreal Engine 5 с нуля. Научитесь создавать уровни и игровые механики. Попробуйте задачу с секретной дверью в Blueprint. Онлайн с наставником ${minimumCourseDuration("unrealEngine")}.`,
  absoluteTitle: true,
  path: "/unreal-engine-course",
  keywords: UNREAL_ENGINE_COURSE_KEYWORDS,
  ogImage: UNREAL_ENGINE_COURSE_OG_IMAGE_PATH,
  ogImageAlt: "Курс Unreal Engine с нуля в ИННОПРОГ",
  ogImageSize: COURSE_OG_IMAGE_SIZE,
});

export default function UnrealEngineCourseRoute() {
  return (
    <>
      <AdultMobileCoursePreload course="unrealEngine" />
      <link rel="preload" as="image" href={unrealEngineDesktopHero} media="(min-width: 768px)" fetchPriority="high" />
      <JsonLd data={unrealEngineCourseJsonLd} />
      <JsonLd data={faqPageJsonLd(courseFaqItems, "/unreal-engine-course")} />
      <JsonLd
        data={webPageJsonLd({
          path: "/unreal-engine-course",
          name: "Курс Unreal Engine с нуля",
          description:
            "Практический онлайн-курс Unreal Engine с Unreal Engine 5, Blueprint, игровыми механиками, UMG, State Tree, оптимизацией. Проектная практика",
          primaryImage: UNREAL_ENGINE_COURSE_OG_IMAGE_PATH,
          primaryEntityId: "https://innoprog.ru/unreal-engine-course#course",
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "Unreal Engine", path: "/unreal-engine-course" },
        ])}
      />
      <App key="unreal-engine-course" initialRoute={{ page: "unrealEngineCourse" }} />
    </>
  );
}
