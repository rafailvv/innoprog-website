import { childrenTeachers } from "./school/teacher-data";
import SchoolPage from "./school/SchoolPage";
import { heroPhoto, mobileHeroMedia, mobileHeroPhoto } from "./school/hero-image";
import source from "./school/source-data.json";
import { childrenCourses, childrenCoursePath } from "./courses/course-data";
import {
  JsonLd,
  createPageMetadata,
  breadcrumbJsonLd,
  faqPageJsonLd,
  absoluteUrl,
  webPageJsonLd,
} from "../seo";

export const metadata = createPageMetadata({
  title: "Курсы программирования для детей 9-17 лет онлайн",
  description:
    "Сравните курсы по возрасту и интересам ребёнка. С 9 лет доступны Python и создание сайтов, с 10 лет — игры, с 12 — нейросети. Вводное занятие бесплатно.",
  path: "/children",
  ogImage: "/og/children-school-v2.png",
  ogImageAlt: "Программирование для детей в ИННОПРОГ",
  ogImageSize: { width: 1200, height: 630 },
  keywords: [
    "курсы программирования для детей",
    "программирование для школьников",
    "онлайн-школа программирования для детей",
  ],
});
export default function Page() {
  return (
    <>
      <link rel="preload" as="image" type="image/avif" imageSrcSet={mobileHeroPhoto.avif} imageSizes={mobileHeroPhoto.sizes} media={mobileHeroMedia} fetchPriority="high" />
      <link rel="preload" as="image" type="image/avif" imageSrcSet={heroPhoto.avif} imageSizes={heroPhoto.sizes} media="(min-width: 768px)" fetchPriority="high" />
      <JsonLd data={{
        ...webPageJsonLd({ path: "/children", primaryImage: "/og/children-school-v2.png", name: "Программирование для детей от 9 до 17 лет", description: "Индивидуальные онлайн-занятия программированием для школьников", primaryEntityId: `${absoluteUrl("/children")}#course-catalog` }),
        mentions: childrenTeachers.map((teacher) => ({
          "@type": "Person", name: teacher.name, image: absoluteUrl(teacher.image), description: teacher.bullets.join(". "),
        })),
      }} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "Программирование для детей", path: "/children" },
        ])}
      />
      <JsonLd
        data={faqPageJsonLd(
          source.faq.map(([question, answer]) => ({
            question,
            answer: [answer],
          })),
          "/children",
        )}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          "@id": `${absoluteUrl("/children")}#course-catalog`,
          name: "Курсы программирования для детей",
          numberOfItems: childrenCourses.length,
          itemListOrder: "https://schema.org/ItemListOrderAscending",
          itemListElement: childrenCourses.map((course, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: course.title,
            url: absoluteUrl(childrenCoursePath(course.slug)),
          })),
        }}
      />
      <SchoolPage />
    </>
  );
}
