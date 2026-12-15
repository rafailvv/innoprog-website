import { ArrowDown } from "lucide-react";
import { PythonDesktopCard, PythonMobileCard } from "../../imports/shared/PythonDirectionCard";
import { ResponsiveSiteFooter } from "../components/ResponsiveSiteFooter";
import { FREE_COURSES_LINK } from "../courseNavigation";
import { coursePath, courses } from "./catalog";
import { JsonLd, SITE_URL, absoluteUrl, breadcrumbJsonLd, createPageMetadata, webPageJsonLd } from "../seo";
import { SvedenHeader } from "../sveden/SvedenHeader";
import { CourseCarousel } from "./CourseCarousel";
import styles from "./free-courses.module.css";

const catalogDescription = "Бесплатные курсы ИННОПРОГ для новичков. Напишите первую программу на Python, проанализируйте данные, соберите отчёт по заказам в SQL или спрогнозируйте время доставки с помощью машинного обучения.";

export const metadata = createPageMetadata({
  title: "Бесплатные курсы программирования с нуля",
  description: catalogDescription,
  path: FREE_COURSES_LINK.href,
});

export default function FreeCoursesPage() {
  return (
    <>
      <JsonLd data={webPageJsonLd({
        path: FREE_COURSES_LINK.href,
        name: FREE_COURSES_LINK.label,
        description: catalogDescription,
        pageType: "CollectionPage",
        primaryImage: "/free-courses-banner-pearl.webp",
        primaryEntityId: `${absoluteUrl(FREE_COURSES_LINK.href)}#course-catalog`,
      })} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "ItemList",
        "@id": `${absoluteUrl(FREE_COURSES_LINK.href)}#course-catalog`,
        name: FREE_COURSES_LINK.label,
        itemListElement: courses.map(({ slug }, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: { "@id": `${absoluteUrl(coursePath(slug))}#course` },
        })),
      }} />
      <JsonLd data={breadcrumbJsonLd([
        { name: "Главная", path: "/" },
        { name: FREE_COURSES_LINK.label, path: FREE_COURSES_LINK.href },
      ])} />
      {courses.map(({ slug, title, description }) => {
        const url = absoluteUrl(coursePath(slug));
        return <JsonLd key={slug} data={{
          "@context": "https://schema.org",
          "@type": "Course",
          "@id": `${url}#course`,
          url,
          name: title,
          description,
          inLanguage: "ru-RU",
          isAccessibleForFree: true,
          provider: { "@id": `${SITE_URL}/#organization` },
        }} />;
      })}
      <SvedenHeader />
      <main className={styles.landing}>
        <section className={`${styles.container} ${styles.hero}`} aria-labelledby="free-courses-title">
          <div className={styles.heroCopy}>
            <h1 id="free-courses-title">{FREE_COURSES_LINK.label}</h1>
            <p>Изучите основы программирования, напишите первый код или попробуйте себя в аналитике и машинном обучении. Все курсы рассчитаны на новичков.</p>
            <a className={styles.heroAction} href="#programs">
              выберите курс
              <span><ArrowDown aria-hidden="true" size={24} /></span>
            </a>
          </div>
          <div className={styles.heroVisual} aria-hidden="true">
            <img
              alt=""
              src="/free-courses-banner-pearl.webp"
              srcSet="/free-courses-banner-pearl-480.webp 480w, /free-courses-banner-pearl.webp 780w"
              sizes="(max-width: 767px) min(70vw, 260px), 420px"
              width={780}
              height={822}
              fetchPriority="high"
            />
          </div>
        </section>
        <section className={styles.programs} id="programs" aria-labelledby="free-courses-programs-title">
          <div className={styles.container}>
            <h2 id="free-courses-programs-title">Курсы</h2>
            <CourseCarousel courses={courses.map(({ slug, title }) => ({ slug, title }))}>
              {courses.map(({ slug, tags, ...course }) => {
                const card = { ...course, href: coursePath(slug), tagRows: [tags.slice(0, 2), tags.slice(2)] };
                return <div key={slug} id={slug}>
                  <div className={styles.desktop}><PythonDesktopCard {...card} catalog /></div>
                  <div className={styles.mobile}><PythonMobileCard {...card} catalog /></div>
                </div>;
              })}
            </CourseCarousel>
          </div>
        </section>
      </main>
      <ResponsiveSiteFooter />
    </>
  );
}
