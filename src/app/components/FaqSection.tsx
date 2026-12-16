import type { ReactNode, Ref } from "react";
import styles from "./FaqSection.module.css";

type Props = {
  questions: readonly { question: string; answer: ReactNode }[];
  layout: "desktop" | "mobile" | "responsive";
  sectionRef?: Ref<HTMLElement>;
};

export function FaqSection({ questions, layout, sectionRef }: Props) {
  const titleId = layout === "responsive" ? "course-faq-title" : "home-faq-title";
  const variant = layout === "mobile" ? styles.compact : layout === "responsive" ? styles.responsive : "";
  return (
    <section
      aria-labelledby={titleId}
      className={`${styles.section} ${variant}`}
      id="faq"
      ref={sectionRef}
    >
      <h2 className={styles.title} id={titleId}>
        <span>Часто задаваемые</span>{" "}
        <span className={styles.titleAccent}>вопросы</span>
      </h2>
      <div className="site-course-faq-list">
        {questions.map(({ question, answer }) => (
          <details name={layout === "responsive" ? "course-faq" : undefined} className="site-course-faq-item" key={question}>
            <summary className={`site-course-faq-trigger site-course-faq-trigger--${layout} ${styles.trigger}`}>
              <span className={`site-course-faq-question site-course-faq-question--${layout}`}>{question}</span>
              <span aria-hidden="true" className="site-course-faq-arrow">
                <svg className="block size-full" fill="none" viewBox="0 0 29.4591 29.4564">
                  <path d="M0 14.7318H28M13.125 28.7281L28 14.7318L13.125 0.728109" stroke="currentColor" strokeWidth="2" />
                </svg>
              </span>
            </summary>
            <div className={`site-course-faq-answer site-course-faq-answer--${layout} ${styles.answer}`}>
              <p>{answer}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
