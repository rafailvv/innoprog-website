import { BlogImage } from "./BlogImage";
import Link from "next/link";
import type { BlogArticle } from "./types";
import { articleDate, readingMinutes } from "./data";
import { BlogArrow } from "./BlogArrow";
import styles from "./blog.module.css";

export function ArticleCard({ article, featured = false }: { article: BlogArticle; featured?: boolean }) {
  return (
    <article id={`card-${article.slug}`} className={featured ? styles.featured : styles.card}>
      <Link prefetch={false} href={`/blog/${article.slug}`} aria-labelledby={`card-title-${article.slug}`}>
        <BlogImage image={article.hero} variant={featured ? "featured" : "card"} />
        <div className={styles.cardBody}>
          <div className={styles.cardMeta}>
            <span>{article.category}</span>
            <span>{readingMinutes(article)} мин</span>
          </div>
          <h3 id={`card-title-${article.slug}`}>{article.title}</h3>
          <p>{article.excerpt}</p>
          <div className={styles.cardBottom}>
            <time dateTime={article.publishedAt}>{articleDate(article.publishedAt)}</time>
            <span className={styles.cardArrow}>
              <BlogArrow />
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}
