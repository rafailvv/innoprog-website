import { childrenTeachers } from "./teacher-data";
import styles from "./school.module.css";

export default function ChildrenTeachers({ id = "teachers", className }: { id?: string; className?: string }) {
  const headingId = `${id}-title`;

  return (
    <section
      className={className ? `${styles.teachers} ${className}` : styles.teachers}
      id={id}
      aria-labelledby={headingId}
    >
      <h2 id={headingId}>Преподаватели</h2>
      <div className={styles.teacherGrid}>
        {childrenTeachers.map(({ name, image, bullets }) => (
          <article key={name}>
            <div className={styles.teacherPortrait}>
              <img loading="lazy" decoding="async" src={image} alt={name} width={380} height={320} />
            </div>
            <div className={styles.teacherCard}>
              <h3>{name}</h3>
              <ul>
                {bullets.map((text) => <li key={text}>{text}</li>)}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
