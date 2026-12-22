import { ArticleContents } from "../ArticleContents";
import { ScheduleDemo } from "../ScheduleDemo";
import { BlogCourseCard } from "../BlogCourseCard";
import { BlogImage } from "../BlogImage";
import { BlogArrow } from "../BlogArrow";
import { Practice, ComparePractice } from "../../components/Practice";
import { articleTasks } from "../../components/practiceData";

import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd, absoluteUrl, breadcrumbJsonLd, webPageJsonLd } from "../../seo";
import {
  BLOG_ARTICLES,
  relatedArticles,
  articleAuthor,
  articleDate,
  articleModifiedAt,
  findArticle,
  readingMinutes,
} from "../data";
import { articleFaqJsonLd, articleJsonLd, articleMetadata } from "../metadata";
import { BlogShell } from "../BlogShell";
import { ArticleBody } from "../ArticleBody";
import { ArticleCard } from "../ArticleCard";
import { BlogTrialBanner } from "../BlogTrialBanner";
import styles from "../blog.module.css";

const articlePractice: Record<string, keyof typeof articleTasks> = {
  "kak-ustanovit-python": "installPython",
  "proekty-na-python-dlya-shkolnikov": "pythonProjects",
  "chto-takoe-vaibkoding": "vibeCoding",
  "filtr-raspisaniya-javascript": "schedule",
  "data-scientist-ili-ml-inzhener": "mlEngineer",
  "python-razrabotchik-s-nulya": "shop",
  "data-science-s-nulya": "dataScience",
  "produktovaya-analitika-metriki-ab-testy": "dataAnalyst",
  "analitik-dannyh-ili-data-scientist": "analysis",
  "kak-vybrat-programmirovanie-rebenku": "space",
};

// Unknown slugs must reach notFound(); Next 15's static-only fallback logs NoFallbackError.
export const dynamicParams = true;
export function generateStaticParams() {
  return BLOG_ARTICLES.map((article) => ({ slug: article.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const article = findArticle((await params).slug);
  if (!article) notFound();
  return articleMetadata(article);
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const article = findArticle((await params).slug);
  if (!article) notFound();
  const author = articleAuthor(article);
  const path = `/blog/${article.slug}`;
  const modified = articleModifiedAt(article);
  const comparison = article.slug === "python-ili-frontend";
  const practice = articlePractice[article.slug];
  const inlinePractice = article.sections.some(section => section.id === "practice");
  const related = relatedArticles(article);
  const trialAfterIndex = Math.max(0, Math.floor(article.sections.length / 2) - 1);
  return (
    <BlogShell waitsForFirstPaint={article.hero.src.startsWith("/blog/images/")}>
      <JsonLd data={articleJsonLd(article)} />
      {article.faq.length > 0 && <JsonLd data={articleFaqJsonLd(article)} />}
      <JsonLd
        data={webPageJsonLd({
          path,
          name: article.title,
          description: article.description,
          primaryImage: article.hero.src,
          primaryEntityId: `${absoluteUrl(path)}#article`,
          significantLinks: ["/blog", article.course.href, ...related.map((entry) => `/blog/${entry.slug}`)],
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Главная", path: "/" },
          { name: "Блог", path: "/blog" },
          { name: article.title, path },
        ])}
      />
      <nav className={styles.breadcrumbs} aria-label="Хлебные крошки">
        <Link prefetch={false} href="/">
          Главная
        </Link>
        <span aria-hidden="true">/</span>
        <Link prefetch={false} href="/blog">
          Блог
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{article.category}</span>
      </nav>
      <article aria-labelledby="article-title">
        <div className={styles.opening}>
          <header className={styles.articleHeader}>
            <h1 id="article-title">{article.title}</h1>
            <p className={styles.articleExcerpt}>{article.excerpt}</p>
            <div className={styles.byline} id="article-author">
              <div className={styles.author}>
                <span className={styles.avatar} data-author={author.id}>
                  <img src={author.portrait} width="480" height="752" alt="" decoding="async" fetchPriority="low" />
                </span>
                <div>
                  <strong>{author.name}</strong>
                  <div className={author.id === "pavel-krotov" ? styles.fullBio : undefined}>
                    <div>{author.role}, {author.detail}</div>
                    <div>{author.background}</div>
                  </div>
                  {author.id === "pavel-krotov" && (
                    <div className={styles.shortBio}>
                      <div>Полуфиналист ICPC</div>
                      <div>ЕГЭ по информатике — 96 баллов</div>
                    </div>
                  )}
                </div>
              </div>
              <div className={styles.dates}>
                <span>
                  Опубликовано <time dateTime={article.publishedAt}>{articleDate(article.publishedAt)}</time>
                </span>
                {modified > article.publishedAt && (
                  <span>
                    Обновлено <time dateTime={modified}>{articleDate(modified)}</time>
                  </span>
                )}
              </div>
            </div>
            <div className={styles.articleActions}>
              {(comparison || practice || inlinePractice) && (
                <a href="#practice">
                  {comparison ? "Попробовать оба направления" : "Решить задачу"} <BlogArrow />
                </a>
              )}
              <span>{readingMinutes(article)} мин чтения</span>
            </div>
          </header>
          <figure className={styles.articleHero} data-wide={article.hero.width / article.hero.height > 1.7 || undefined}>
            <BlogImage image={article.hero} variant="hero" />
          </figure>
        </div>
        <div className={styles.articleLayout}>
          <ArticleContents entries={[
            ...article.sections.map(({ id, title }) => ({ id, title })),
            ...(article.faq.length ? [{ id: "article-faq", title: "Частые вопросы" }] : []),
            { id: "article-related", title: "Читайте также" },
          ]} />
          <div className={styles.prose}>
            {article.introduction.length > 0 && <div className={styles.lead}>
              {article.introduction.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>}
            {article.demo === "schedule" && <ScheduleDemo />}
            {article.sections.map((section, sectionIndex) => (
              <Fragment key={section.id}>
                <section className={styles.articleSection} id={section.id}>
                  <h2>{section.title}</h2>
                  {section.blocks.map((block, index) => (
                    <ArticleBody block={block} key={index} />
                  ))}
                  {section.id === "practice" && practice && (
                    <Practice variant="article" task={articleTasks[practice]} />
                  )}
                </section>
                {sectionIndex === trialAfterIndex && <BlogTrialBanner variant="article" />}
              </Fragment>
            ))}
            {!inlinePractice && (comparison || practice) && (
              <div className={styles.practiceTarget} id="practice" tabIndex={-1}>
                {comparison ? (
                  <ComparePractice python={articleTasks.python} frontend={articleTasks.frontend} />
                ) : (
                  <Practice variant="article" task={articleTasks[practice]} />
                )}
              </div>
            )}
            <BlogCourseCard course={article.course} />
            {article.faq.length > 0 && (
              <section className={styles.faq} aria-labelledby="article-faq">
                <h2 id="article-faq">
                  Частые <span>вопросы</span>
                </h2>
                {article.faq.map((item) => (
                  <details className="site-course-faq-item" key={item.question}>
                    <summary className="site-course-faq-trigger">
                      <span className="site-course-faq-question">{item.question}</span>
                      <span className="site-course-faq-arrow">
                        <BlogArrow />
                      </span>
                    </summary>
                    <p>{item.answer}</p>
                  </details>
                ))}
              </section>
            )}
            {article.sources.length > 0 && (
              <section className={styles.sources} aria-labelledby="article-sources">
                <h2 id="article-sources">Источники и документация</h2>
                <ul>
                  {article.sources.map((source) => (
                    <li key={source.url}>
                      <a href={source.url} rel="noopener noreferrer" target="_blank">
                        {source.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </article>
      <section className={styles.related} aria-labelledby="article-related">
        <div className={styles.sectionHeading}>
          <h2 id="article-related">
            Читайте <span>также</span>
          </h2>
          <Link prefetch={false} href="/blog">
            Все статьи <BlogArrow />
          </Link>
        </div>
        <div className={styles.cards}>
          {related.map((entry) => (
            <ArticleCard key={entry.slug} article={entry} />
          ))}
        </div>
      </section>
    </BlogShell>
  );
}
