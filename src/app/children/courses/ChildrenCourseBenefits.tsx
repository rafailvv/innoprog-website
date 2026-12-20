import { BadgeCheck, BriefcaseBusiness, Percent, Wallet } from "lucide-react";
import CourseArrow from "./CourseArrow";
import school from "../school/school.module.css";
import styles from "./course.module.css";

const benefits = (teacherDescription?: string) => [
  {
    Icon: BadgeCheck,
    title: "Образовательная лицензия",
    description: "Вы выбираете не кружок, а даёте детям качественное образование. Наша программы прошли аккредитацию в РФ и соответствуют отечественным стандартам",
  },
  {
    Icon: Wallet,
    title: "Гибкие возможности оплаты",
    description: "Оплачивайте занятия один раз в месяц напрямую школе, без банковского кредита и оформления рассрочки. Условия оплаты обсудим перед началом занятий",
  },
  {
    Icon: Percent,
    title: "Обучение с выгодой для семьи",
    description: "Можно оплатить обучение материнским капиталом, а по окончании курса получить налоговый вычет 13%. Обсудим с вами возможные варианты оплаты",
  },
  {
    Icon: BriefcaseBusiness,
    title: "Преподаватели-практики",
    description: teacherDescription ?? "Дети учатся у действующих ИТ-специалистов и видят, как эти навыки используются в реальных проектах. На занятиях дети применяют эти навыки на практике",
  },
];

export default function ChildrenCourseBenefits({ className, opensDialog = false, teacherDescription }: { className?: string; opensDialog?: boolean; teacherDescription?: string }) {
  return (
    <section className={className ? `${styles.courseBenefits} ${className}` : styles.courseBenefits} id="course-section-benefits" aria-labelledby="course-benefits-title">
      <h2 className={styles.sectionTitle} id="course-benefits-title">Почему выбирают ИННОПРОГ</h2>
      <ul className={styles.courseBenefitCards} role="list">
        {benefits(teacherDescription).map(({ Icon, title, description }) => (
          <li key={title}>
            <span className={styles.courseBenefitIcon}><Icon size={24} aria-hidden="true" /></span>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ul>
      <a className={`${school.button} ${styles.cta}`} href="#application" data-site-trial={opensDialog ? "" : undefined} aria-haspopup={opensDialog ? "dialog" : undefined}>
        записаться на бесплатное занятие <CourseArrow />
      </a>
    </section>
  );
}
