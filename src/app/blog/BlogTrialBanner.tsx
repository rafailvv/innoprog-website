import { BlogArrow } from "./BlogArrow";
import styles from "./BlogTrialBanner.module.css";

export function BlogTrialBanner({
  variant = "article",
  headingId = "blog-trial-banner",
  className,
}: {
  variant?: "article" | "index";
  headingId?: string;
  className?: string;
}) {
  const containerClassName = [
    styles.banner,
    variant === "index" ? styles.indexVariant : styles.articleVariant,
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <aside className={containerClassName} aria-labelledby={headingId}>
      <div className={styles.copy}>
        <h2 className={styles.title} id={headingId}>
          Бесплатное занятие
        </h2>
        <p className={styles.description}>За 45 минут решите первую задачу вместе с преподавателем</p>
      </div>
      <a className={styles.cta} href="/application?type=trial" data-site-trial aria-haspopup="dialog">
        <span>записаться</span>
        <span className={styles.arrow} aria-hidden="true">
          <BlogArrow />
        </span>
      </a>
    </aside>
  );
}
