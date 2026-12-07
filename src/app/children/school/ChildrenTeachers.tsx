import NearViewportImage from "../../components/NearViewportImage";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../components/ui/carousel";
import { childrenTeachers, type TeacherCardData } from "./teacher-data";
import styles from "./school.module.css";

const portraitSrcSets: Record<string, string> = {
  "/children/school/rafael-960.webp": "/children/school/rafael-portrait-v1-480.webp 480w, /children/school/rafael-portrait-v1-760.webp 760w, /children/school/rafael-960.webp 960w",
  "/children/school/grigory.webp": "/children/school/grigory-portrait-v1-480.webp 480w, /children/school/grigory-portrait-v1-760.webp 760w",
};

function TeacherCard({
  name,
  image,
  bullets,
  compactBullets,
  metrics,
  portraitSize,
}: TeacherCardData) {
  return (
    <article>
      <div className={styles.teacherPortrait} data-portrait-size={portraitSize}>
        <NearViewportImage
          showWithoutJavaScript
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
        <ul data-responsive-bullets={compactBullets ? true : undefined}>
          {bullets.map((text, index) => (
            <li key={text}>
              {compactBullets ? (
                <>
                  <span>{text}</span>
                  <span>{compactBullets[index]}</span>
                </>
              ) : text}
            </li>
          ))}
        </ul>
        <dl className={styles.teacherMetrics}>
          {metrics.map(({ value, label }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}

export default function ChildrenTeachers({
  id = "teachers",
  className,
  headingClassName,
  teachers = childrenTeachers,
}: {
  id?: string;
  className?: string;
  headingClassName?: string;
  teachers?: TeacherCardData[];
}) {
  const headingId = `${id}-title`;

  return (
    <section
      className={className ? `${styles.teachers} ${className}` : styles.teachers}
      id={id}
      aria-labelledby={headingId}
    >
      <h2 id={headingId} className={headingClassName}>Преподаватели</h2>
      <Carousel
        className={styles.teacherCarousel}
        aria-label="Преподаватели ИННОПРОГ"
        aria-roledescription="карусель"
        opts={{ align: "start", breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } } }}
      >
        <CarouselContent>
          {teachers.map((teacher) => (
            <CarouselItem key={teacher.name} aria-roledescription="карточка">
              <TeacherCard {...teacher} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className={styles.teacherCarouselNav}>
          <CarouselPrevious aria-label="Предыдущие преподаватели" />
          <CarouselNext aria-label="Следующие преподаватели" />
        </div>
      </Carousel>
    </section>
  );
}
