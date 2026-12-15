import { minimumCourseDuration } from "../../imports/shared/standardCoursePricing";
import { AdultMobileCoursePreload } from "../../imports/shared/AdultMobileCourseIntro";
import { dataScienceDesktopHeroCandidates, dataScienceDesktopHeroSizes } from "../../imports/courseDesktopHeroAssets";
import App from "../App";
import { getCourseFaqItems } from "../../imports/courseDirectionFaqData";
import { DATA_SCIENCE_COURSE_KEYWORDS } from "../courseKeywords";
import {
  DATA_SCIENCE_COURSE_OG_IMAGE_PATH,
  JsonLd,
  COURSE_OG_IMAGE_SIZE,
  breadcrumbJsonLd,
  createPageMetadata,
  dataScienceCourseJsonLd,
  faqPageJsonLd,
  webPageJsonLd,
} from "../seo";

const courseFaqItems = getCourseFaqItems("dataScience");

export const metadata = createPageMetadata({
  title:
    "Курс Data Science с нуля — Python, SQL и машинное обучение | ИННОПРОГ",
  description:
    `Курс Data Science с нуля. Изучите Python, SQL и статистику, научитесь обучать модели и проверять точность прогноза спроса. Онлайн с наставником ${minimumCourseDuration("dataScience")}. Программа и тарифы.`,
  absoluteTitle: true,
  path: "/data-science-course",
  keywords: DATA_SCIENCE_COURSE_KEYWORDS,
  ogImage: DATA_SCIENCE_COURSE_OG_IMAGE_PATH,
  ogImageAlt: "Курс Data Science с нуля в ИННОПРОГ",
  ogImageSize: COURSE_OG_IMAGE_SIZE,
});

export default function DataScienceCourseRoute() {
  return (
    <>
      <AdultMobileCoursePreload course="dataScience" />
      <link rel="preload" as="image" imageSrcSet={dataScienceDesktopHeroCandidates} imageSizes={dataScienceDesktopHeroSizes} media="(min-width: 768px)" fetchPriority="high" />
      <JsonLd data={dataScienceCourseJsonLd} />
      <JsonLd data={faqPageJsonLd(courseFaqItems, "/data-science-course")} />
      <JsonLd
        data={webPageJsonLd({
          path: "/data-science-course",
          name: "Курс Data Science с нуля",
          description:
            "Практический онлайн-курс Data Science с Python, SQL, машинным обучением, MLOps и 13 проектными работами",
          primaryImage: DATA_SCIENCE_COURSE_OG_IMAGE_PATH,
          primaryEntityId: "https://innoprog.ru/data-science-course#course",
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "Data Science", path: "/data-science-course" },
        ])}
      />
      <App key="data-science-course" initialRoute={{ page: "dataScienceCourse" }} />
    </>
  );
}
