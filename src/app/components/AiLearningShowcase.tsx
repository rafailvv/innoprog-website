import styles from "./AiLearningShowcase.module.css";

export function AiDevelopmentShowcase({ layout }: { layout: "desktop" | "mobile" }) {
  return (
    <section id="ai-development" aria-labelledby="ai-development-title" className={`${styles.showcase} ${styles[layout]}`}>
      <div className={styles.copy}>
        <h2 id="ai-development-title"><span>Программирование</span>{" "}<span>будущего с ИИ</span></h2>
        <p>
          Осваивайте агентское программирование на практике. Проектируйте приложения
          и ставьте задачи ИИ-агенту
        </p>
        <p>
          Разбирайте изменения в коде, исправляйте ошибки и проверяйте результат тестами.
          Пройдите путь от идеи до работающего приложения
        </p>
      </div>
      <picture>
        <source
          media="(prefers-reduced-motion: reduce)"
          srcSet="/images/ai-showcase/ai-development-poster-v5.webp"
        />
        <img
          className={styles.demo}
          src="/images/ai-showcase/ai-development-demo-v6.gif"
          alt="Запись разработки с ИИ: ввод запроса, траектория агента, изменения в коде и проверка фильтра жанров на сайте"
          width={896}
          height={546}
          loading="lazy"
          decoding="async"
        />
      </picture>
    </section>
  );
}

export function CourseAssistant({ layout }: { layout: "desktop" | "mobile" }) {
  return (
    <section aria-labelledby="course-assistant-title" className={`${styles.assistant} ${layout === "desktop" ? styles.assistantDesktop : ""}`}>
      <div className={styles.assistantText}>
        <h3 id="course-assistant-title"><span>Помощь с практическими</span>{" "}<span>заданиями 24/7</span></h3>
        <p>
          Застряли на задании? Откройте ИИ-чат прямо в тренажёре. Он учтёт условие
          и ваш код, объяснит ошибку и подскажет, с чего начать. Если что-то осталось
          непонятно, задайте уточняющий вопрос
        </p>
      </div>
      <img
        src="/images/ai-showcase/assistant-in-lesson.webp"
        alt="Учебное задание с редактором кода и открытым справа чатом ИИ-ассистента"
        width={1024}
        height={642}
        loading="lazy"
        decoding="async"
      />
    </section>
  );
}
