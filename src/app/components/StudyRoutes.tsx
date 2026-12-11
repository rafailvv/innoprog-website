import { ArrowUpRight } from "lucide-react";
import styles from "./Discovery.module.css";

export function StudyRoutes({ compact = false }: { compact?: boolean }) {
  return <section className={styles.picker} data-home="" data-compact={compact || undefined} aria-label="Выбор программы">
    <h2 className={styles.heading}>Для кого <span>выбираете курс?</span></h2>
    <div className={styles.routes}>
      <a href="#courses"><strong>Для себя</strong><small>Курсы программирования и анализа данных с нуля</small><ArrowUpRight aria-hidden="true" /><img alt="" width={512} height={512} loading="lazy" decoding="async" fetchPriority="low" src="/study-adult.webp" /></a>
      <a href="/children#professions"><strong>Для ребёнка</strong><small>Python, сайты и игры для детей 9–17 лет</small><ArrowUpRight aria-hidden="true" /><img alt="" width={512} height={512} loading="lazy" decoding="async" fetchPriority="low" src="/study-child.webp" /></a>
    </div>
  </section>;
}
