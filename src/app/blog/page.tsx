import { Fragment } from "react";
import { BlogArrow } from "./BlogArrow";
import Link from "next/link";
import { JsonLd, absoluteUrl, breadcrumbJsonLd, createPageMetadata, webPageJsonLd } from "../seo";
import { BLOG_ARTICLES, articleCountLabel, BLOG_DESCRIPTION, BLOG_TITLE } from "./data";
import { BlogShell } from "./BlogShell";
import { ArticleCard } from "./ArticleCard";
import { BlogTrialBanner } from "./BlogTrialBanner";
import styles from "./blog.module.css";

export const metadata = createPageMetadata({
  title: "Блог о программировании, данных и выборе курса",
  description: BLOG_DESCRIPTION,
  path: "/blog",
  ogImage: "/blog/images/python-vs-frontend-og.webp",
  ogImageAlt: "Телефон рядом с открытым ноутбуком",
});

export default function BlogPage() {
  return (
    <BlogShell>
      <JsonLd
        data={webPageJsonLd({
          path: "/blog",
          name: BLOG_TITLE,
          description: BLOG_DESCRIPTION,
          pageType: "CollectionPage",
          primaryEntityId: `${absoluteUrl("/blog")}#blog`,
          significantLinks: BLOG_ARTICLES.map((article) => `/blog/${article.slug}`),
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "Блог", path: "/blog" },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Blog",
          "@id": `${absoluteUrl("/blog")}#blog`,
          name: "Блог ИННОПРОГ",
          url: absoluteUrl("/blog"),
          inLanguage: "ru-RU",
          blogPost: BLOG_ARTICLES.map((article) => ({
            "@type": "BlogPosting",
            "@id": `${absoluteUrl(`/blog/${article.slug}`)}#article`,
            headline: article.title,
            url: absoluteUrl(`/blog/${article.slug}`),
            datePublished: article.publishedAt,
            image: absoluteUrl(article.hero.src),
          })),
        }}
      />
      <header className={styles.indexIntro}>
        <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
          <Link href="/">Главная</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Блог</span>
        </nav>
        <h1>
          Программирование <span>и работа с данными</span>
        </h1>
        <p>Разбираем код, решаем задачи и собираем первые проекты</p>
      </header>
      <section aria-labelledby="blog-articles-title">
        <div className={styles.sectionHeading}>
          <h2 id="blog-articles-title">Все статьи</h2>
          <span>{articleCountLabel(BLOG_ARTICLES.length)}</span>
        </div>
        <div className={styles.cards}>
          {BLOG_ARTICLES.map((article, index) => (
            <Fragment key={article.slug}>
              <ArticleCard featured={index === 0} article={article} />
              {index === 3 && <BlogTrialBanner variant="index" />}
            </Fragment>
          ))}
        </div>
      </section>
      <aside className={styles.indexCta}>
        <div>
          <h2>Какой курс выбрать?</h2>
          <p>Подберём программу под ваш опыт и цели</p>
        </div>
        <Link className={styles.primaryLink} href="/application?type=course-selection">
          Подобрать курс <BlogArrow />
        </Link>
      </aside>
    </BlogShell>
  );
}
