import type { LearningStep } from "./courseLearningContent";
import { DirectionArrow } from "./DirectionArrow";
import styles from "./CourseLearningSteps.module.css";

const links = [
  { href: "#course-section-program", label: "посмотреть программу обучения" },
  { href: "#course-section-projects", label: "посмотреть проекты курса" },
];

type CourseLearningStepsProps = {
  title: string;
  introduction: string;
  steps: readonly LearningStep[];
  compact: boolean;
};

export function CourseLearningSteps({
  title, introduction, steps, compact,
}: CourseLearningStepsProps) {
  return (
    <section
      aria-labelledby="course-start-heading"
      className={`${styles.section}${compact ? ` ${styles.compact}` : ""}`}
    >
      <div className={styles.heading}>
        <h2 id="course-start-heading">
          <span className={styles.title}>{title}</span>
          <span className={styles.subtitle}>Как проходит обучение</span>
        </h2>
        <p>{introduction}</p>
      </div>
      <ol className={styles.steps} role="list">
        {steps.map(({ title: stepTitle, description, artwork }, index) => (
          <li className={styles.step} key={stepTitle}>
            <div className={styles.artwork} aria-hidden="true">
              <img src={artwork} alt="" loading="lazy" decoding="async" />
            </div>
            <span className={styles.number} aria-hidden="true">{`(${index + 1})`}</span>
            <h3>{stepTitle}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ol>
      <div className={styles.links}>
        {links.map(({ href, label }) => (
          <a href={href} key={href}>
            {label}
            <DirectionArrow compact />
          </a>
        ))}
      </div>
    </section>
  );
}
