import { cppMobileHeroAvifCandidates, cppMobileHeroSizes } from "../../imports/courseMobileHeroAssets";
import { cppDesktopHero } from "../../imports/courseDesktopHeroAssets";
import App from "../App";
import { getCourseFaqItems } from "../../imports/courseDirectionFaqData";
import { CPP_COURSE_KEYWORDS } from "../courseKeywords";
import {
  CPP_COURSE_OG_IMAGE_PATH,
  COURSE_OG_IMAGE_SIZE,
  JsonLd,
  breadcrumbJsonLd,
  cppCourseJsonLd,
  createPageMetadata,
  faqPageJsonLd,
  webPageJsonLd,
} from "../seo";

const courseFaqItems = getCourseFaqItems("cpp");

export const metadata = createPageMetadata({
  title:
    "Курс C++ с нуля онлайн с наставником — ИННОПРОГ",
  description:
    "Обучение C++ с нуля онлайн: алгоритмы, структуры данных, ООП, STL, CMake и Linux. Индивидуальные занятия с наставником. Программа на 12 месяцев и тарифы.",
  absoluteTitle: true,
  path: "/cpp-developer-course",
  keywords: CPP_COURSE_KEYWORDS,
  ogImage: CPP_COURSE_OG_IMAGE_PATH,
  ogImageAlt: "Курс C++ разработчик с нуля в ИННОПРОГ",
  ogImageSize: COURSE_OG_IMAGE_SIZE,
});

export default function CppCourseRoute() {
  return (
    <>
      <link rel="preload" as="image" type="image/avif" imageSrcSet={cppMobileHeroAvifCandidates} imageSizes={cppMobileHeroSizes} media="(width < 768px)" fetchPriority="high" />
      <link rel="preload" as="image" href={cppDesktopHero} media="(min-width: 768px)" fetchPriority="high" />
      <JsonLd data={cppCourseJsonLd} />
      <JsonLd data={faqPageJsonLd(courseFaqItems, "/cpp-developer-course")} />
      <JsonLd
        data={webPageJsonLd({
          path: "/cpp-developer-course",
          name: "Курс C++ разработчик с нуля",
          description:
            "Практический онлайн-курс C++ разработчик с C++, алгоритмами, STL, ООП, Git, CMake, SQL, Linux, тестами. Проектная практика",
          primaryEntityId: "https://innoprog.ru/cpp-developer-course#course",
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "C++ разработчик", path: "/cpp-developer-course" },
        ])}
      />
      <App key="cpp-developer-course" initialRoute={{ page: "cppCourse" }} />
    </>
  );
}
