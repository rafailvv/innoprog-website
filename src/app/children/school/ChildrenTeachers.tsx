import { childrenTeachers } from "./teacher-data";
import styles from "./school.module.css";

const portraitSrcSets: Record<string, string> = {
  "/children/school/rafael-960.webp": "/children/school/rafael-portrait-v1-480.webp 480w, /children/school/rafael-portrait-v1-760.webp 760w, /children/school/rafael-960.webp 960w",
  "/children/school/grigory.webp": "/children/school/grigory-portrait-v1-480.webp 480w, /children/school/grigory-portrait-v1-760.webp 760w",
};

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
              <img
                loading="lazy"
                decoding="async"
                src={image}
                srcSet={portraitSrcSets[image]}
                sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1439px) 30vw, 400px"
                alt={name}
                width={380}
                height={320}
              />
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
