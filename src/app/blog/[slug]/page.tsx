import { Practice, ComparePractice } from "../../components/Practice";
import { articleTasks } from "../../components/practiceData";

import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd, absoluteUrl, breadcrumbJsonLd, webPageJsonLd } from "../../seo";
import { BLOG_ARTICLES, BLOG_AUTHOR, articleDate, articleModifiedAt, findArticle, readingMinutes } from "../data";
import { articleFaqJsonLd, articleJsonLd, articleMetadata } from "../metadata";
import { BlogShell } from "../BlogShell";
import { ArticleBody } from "../ArticleBody";
import { ArticleCard } from "../ArticleCard";
import { BlogTrialBanner } from "../BlogTrialBanner";
import styles from "../blog.module.css";

const articlePractice: Record<string, keyof typeof articleTasks> = {
  "data-scientist-ili-ml-inzhener": "mlEngineer",
  "python-razrabotchik-s-nulya": "shop",
  "data-science-s-nulya": "dataScience",
  "produktovaya-analitika-metriki-ab-testy": "dataAnalyst",
  "analitik-dannyh-ili-data-scientist": "analysis",
  "kak-vybrat-programmirovanie-rebenku": "space",
};


const articlesWithMobileHero = new Set([
  "python-razrabotchik-s-nulya",
  "data-science-s-nulya",
  "produktovaya-analitika-metriki-ab-testy",
  "python-ili-frontend",
  "analitik-dannyh-ili-data-scientist",
  "data-scientist-ili-ml-inzhener",
]);
const mobileHeroSizes = "calc(100vw - 32px)";

// Unknown slugs must reach notFound(); Next 15's static-only fallback logs NoFallbackError.
export const dynamicParams = true;
export function generateStaticParams() { return BLOG_ARTICLES.map((article) => ({ slug: article.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const article = findArticle((await params).slug);
  if (!article) notFound();
  return articleMetadata(article);
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const article = findArticle((await params).slug);
  if (!article) notFound();
  const path = `/blog/${article.slug}`;
  const modified = articleModifiedAt(article);
  const comparison = article.slug === "python-ili-frontend";
  const practice = articlePractice[article.slug];
  const related = BLOG_ARTICLES.filter((entry) => entry.slug !== article.slug);
  const trialAfterIndex = Math.max(0, Math.floor(article.sections.length / 2) - 1);
  const mobileHero = articlesWithMobileHero.has(article.slug)
    ? article.hero.src.replace(/\.webp$/, "")
    : undefined;
  const mobileHeroSrcSet = mobileHero
    ? `${mobileHero}-768.avif 768w, ${mobileHero}-1200.avif 1200w`
    : undefined;
  const hero = (
    <img src={article.hero.src} alt={article.hero.alt} width={article.hero.width} height={article.hero.height} fetchPriority="high" decoding="async" />
  );
  return <BlogShell waitsForFirstPaint={Boolean(mobileHeroSrcSet)}>
    {mobileHeroSrcSet && (
      <link rel="preload" as="image" type="image/avif" imageSrcSet={mobileHeroSrcSet} imageSizes={mobileHeroSizes} media="(width < 768px)" fetchPriority="high" />
    )}
    <JsonLd data={articleJsonLd(article)} />
    {article.faq.length > 0 && <JsonLd data={articleFaqJsonLd(article)} />}
    <JsonLd data={webPageJsonLd({ path, name: article.title, description: article.description, primaryEntityId: `${absoluteUrl(path)}#article`, significantLinks: ["/blog", article.course.href, ...related.map((entry) => `/blog/${entry.slug}`)] })} />
    <JsonLd data={breadcrumbJsonLd([{ name: "Главная", path: "/" }, { name: "Блог", path: "/blog" }, { name: article.title, path }])} />
    <nav className={styles.breadcrumbs} aria-label="Хлебные крошки"><Link prefetch={false} href="/">Главная</Link><span aria-hidden="true">/</span><Link prefetch={false} href="/blog">Блог</Link><span aria-hidden="true">/</span><span aria-current="page">{article.category}</span></nav>
    <article aria-labelledby="article-title">
      <header className={styles.articleHeader}>
        <span className={styles.tag}>{article.category}</span>
        <h1 id="article-title">{article.title}</h1>
        <p className={styles.articleExcerpt}>{article.excerpt}</p>
        <div className={styles.byline} id="article-author">
          <div><strong>Автор — {BLOG_AUTHOR.name}</strong>, {BLOG_AUTHOR.role}.</div>
          <div>{BLOG_AUTHOR.background}</div>
          <div className={styles.dates}>
            <span>Опубликовано <time dateTime={article.publishedAt}>{articleDate(article.publishedAt)}</time></span>
            {modified > article.publishedAt && <span>Обновлено <time dateTime={modified}>{articleDate(modified)}</time></span>}
          </div>
        </div>
        <div className={styles.articleActions}>
          {(comparison || practice) && <a href="#practice">{comparison ? "Попробовать оба направления" : "Решить задачу"} <span aria-hidden="true">↓</span></a>}
          <span>{readingMinutes(article)} мин чтения</span>
        </div>
      </header>
      <figure className={styles.articleHero}>
        {mobileHeroSrcSet ? (
          <picture data-course-first-paint="">
            <source type="image/avif" media="(width < 768px)" srcSet={mobileHeroSrcSet} sizes={mobileHeroSizes} />
            {hero}
          </picture>
        ) : hero}
      </figure>
      <div className={styles.articleLayout}>
        <aside className={styles.toc} aria-labelledby="article-toc-title"><div className={styles.tocInner}><h2 id="article-toc-title">В этой статье</h2><ol>{article.sections.map((section) => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ol></div></aside>
        <div className={styles.prose}>
          <div className={styles.lead}>{article.introduction.map((text) => <p key={text}>{text}</p>)}</div>
          {article.sections.map((section, sectionIndex) => (
            <Fragment key={section.id}>
              <section className={styles.articleSection} id={section.id}><h2>{section.title}</h2>{section.blocks.map((block, index) => <ArticleBody block={block} key={index} />)}</section>
              {sectionIndex === trialAfterIndex && <BlogTrialBanner variant="article" />}
            </Fragment>
          ))}
          {(comparison || practice) && (
            <div className={styles.practiceTarget} id="practice" tabIndex={-1}>
              {comparison ? <ComparePractice python={articleTasks.python} frontend={articleTasks.frontend} /> : <Practice variant="article" task={articleTasks[practice]} />}
            </div>
          )}
          {article.faq.length > 0 && <section className={styles.faq} aria-labelledby="article-faq"><h2 id="article-faq">Частые вопросы</h2>{article.faq.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</section>}
          {article.sources.length > 0 && <section className={styles.sources} aria-labelledby="article-sources"><h2 id="article-sources">Источники и документация</h2><ul>{article.sources.map((source) => <li key={source.url}><a href={source.url} rel="noopener noreferrer" target="_blank">{source.title}<span aria-hidden="true"> ↗</span></a></li>)}</ul></section>}
          <aside className={styles.courseCta} id="article-course"><p>{article.course.description}</p><Link prefetch={false} className={styles.primaryLink} href={article.course.href}>{article.course.label}<span aria-hidden="true">↗</span></Link></aside>
        </div>
      </div>
    </article>
    <section className={styles.related} aria-labelledby="article-related"><div className={styles.sectionHeading}><h2 id="article-related">Читайте также</h2><Link prefetch={false} href="/blog">Все статьи ↗</Link></div><div className={styles.relatedCards}>{related.map((entry) => <ArticleCard key={entry.slug} article={entry} />)}</div></section>
  </BlogShell>;
}
