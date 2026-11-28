import { frontendMobileHeroAvifCandidates, frontendMobileHeroSizes } from "../../imports/courseMobileHeroAssets";
import { frontendDesktopHero } from "../../imports/courseDesktopHeroAssets";
import App from "../App";
import { getCourseFaqItems } from "../../imports/courseDirectionFaqData";
import { FRONTEND_COURSE_KEYWORDS } from "../courseKeywords";
import {
  FRONTEND_COURSE_OG_IMAGE_PATH,
  JsonLd,
  COURSE_OG_IMAGE_SIZE,
  breadcrumbJsonLd,
  createPageMetadata,
  faqPageJsonLd,
  frontendCourseJsonLd,
  webPageJsonLd,
} from "../seo";

const courseFaqItems = getCourseFaqItems("frontend");

export const metadata = createPageMetadata({
  title:
    "Курс frontend с нуля: JavaScript и React онлайн — ИННОПРОГ",
  description:
    "Frontend-разработка с нуля: HTML, CSS, JavaScript, TypeScript и React. Индивидуальные онлайн-занятия с наставником, практика, программа на 10 месяцев и тарифы.",
  absoluteTitle: true,
  path: "/frontend-developer-course",
  keywords: FRONTEND_COURSE_KEYWORDS,
  ogImage: FRONTEND_COURSE_OG_IMAGE_PATH,
  ogImageAlt: "Курс Frontend-разработчик с нуля в ИННОПРОГ",
  ogImageSize: COURSE_OG_IMAGE_SIZE,
});

export default function FrontendCourseRoute() {
  return (
    <>
      <link rel="preload" as="image" type="image/avif" imageSrcSet={frontendMobileHeroAvifCandidates} imageSizes={frontendMobileHeroSizes} media="(width < 768px)" fetchPriority="high" />
      <link rel="preload" as="image" href={frontendDesktopHero} media="(min-width: 768px)" fetchPriority="high" />
      <JsonLd data={frontendCourseJsonLd} />
      <JsonLd data={faqPageJsonLd(courseFaqItems, "/frontend-developer-course")} />
      <JsonLd
        data={webPageJsonLd({
          path: "/frontend-developer-course",
          name: "Курс Frontend-разработчик с нуля",
          description:
            "Практический онлайн-курс Frontend-разработчик с HTML, CSS, JavaScript, TypeScript, React, API, тестами. Проектная практика",
          primaryEntityId: "https://innoprog.ru/frontend-developer-course#course",
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "Frontend-разработчик", path: "/frontend-developer-course" },
        ])}
      />
      <App key="frontend-developer-course" initialRoute={{ page: "frontendCourse" }} />
    </>
  );
}
