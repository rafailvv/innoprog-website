import { ArrowUpRight, ChevronDown, Layers, GraduationCap } from "lucide-react";
import programs from "./professionalPrograms.json";
import { adultCoursePrices, courseTariffHref, trainingDuration, type CourseTariffKey } from "./standardCoursePricing";
import styles from "./ProgramLevels.module.css";

// Hours of the four additional subjects, in tariff order (ОБР-18, section 2.1).
export const extraHours = {
  python: [72, 72, 64, 48],
  dataScience: [72, 64, 60, 60],
  frontend: [80, 64, 64, 48],
  dataAnalyst: [72, 72, 56, 56],
  cpp: [72, 64, 60, 60],
  mobileDeveloper: [56, 48, 80, 72],
  unrealEngine: [64, 80, 64, 48],
  java: [80, 56, 56, 64],
  mlEngineer: [64, 72, 56, 64],
} as const satisfies Record<CourseTariffKey, readonly number[]>;

export function ProgramLevels({ course, compact = false }: { course: CourseTariffKey; compact?: boolean }) {
  const { junior, middle } = programs[course];
  const hours = extraHours[course];
  const additional = hours.reduce<number>((total, value) => total + value, 0);
  const difference = middle.hours - junior.hours;

  return (
    <section className={styles.levels} data-program-levels={course} data-compact={compact || undefined} aria-label="Сравнение программ профессиональной переподготовки">
      <p className={styles.label}>Программы профессиональной переподготовки</p>
      <div className={styles.plans}>
        {(["junior", "middle"] as const).map(level => {
          const Icon = level === "junior" ? Layers : GraduationCap;
          const plan = programs[course][level];
          return (
            <div className={styles.card} key={level}>
              <Icon aria-hidden="true" />
              <div>
                <h3>{level === "junior" ? "Junior" : "Middle"}</h3>
                <p>{trainingDuration(plan.months)}<span>{plan.hours.toLocaleString("ru-RU")} ак. ч.</span></p>
              </div>
            </div>
          );
        })}
      </div>
      <details>
        <summary>Что добавится в Middle?<ChevronDown aria-hidden="true" /></summary>
        <p>В Middle на {difference} ак. ч. больше, чем в Junior. Из них {additional} ак. ч. занимают четыре новых модуля, ещё {difference - additional} ак. ч. добавляются к основной программе.</p>
        <ul>
          {adultCoursePrices[course].extensions.map((title, i) => (
            <li key={title}>{title}<span>{hours[i]} ак. ч.</span></li>
          ))}
        </ul>
        {course === "python" && (
          <p className={styles.note}>
            <strong>Как это выглядит в кабинете?</strong> В некоторых группах в раздел «Дополнительные» вынесены веб-вёрстка и JavaScript, Redis и Celery, Telegram-боты и углублённый FastAPI. Доступ к этим карточкам зависит от условий обучения. В плане переподготовки Junior есть все четыре темы.
          </p>
        )}
      </details>
      <div className={styles.footer}>
        <strong>Учебный план Junior</strong>
        <a href={courseTariffHref(course)}>Сравнить тарифы<ArrowUpRight aria-hidden="true" /></a>
      </div>
    </section>
  );
}
