import { MynauiTelegram, TablerPhoneCall } from "../../imports/shared/ContactIcons";
import { COURSE_INTERNSHIP_LABEL, coursePlanPrice, courseTaxBenefitAmount, formatRubles, lowestInstallmentCourse } from "../../imports/shared/standardCoursePricing";
import styles from "./HomeCommercialBlocks.module.css";

export function HomeCoursesLink({ compact = false }: { compact?: boolean }) {
  return <a className={`site-home-courses-link${compact ? " site-home-courses-link--mobile" : ""}`} href="#courses">выбрать курс</a>;
}

const priceTerms = [
  { key: "payment", text: "Помесячная оплата, можно БЕЗ\u00a0РАССРОЧКИ" },
  {
    key: "tax",
    text: <>Поможем оформить налоговый вычет до <span className={styles.taxAmount}>{courseTaxBenefitAmount()}</span></>,
  },
  { key: "internship", text: COURSE_INTERNSHIP_LABEL },
  { key: "cancellation", text: "Отказаться можно в любой момент" },
];

export function HomePricePanel({ compact = false }: { compact?: boolean }) {
  const minimumPayment = coursePlanPrice(lowestInstallmentCourse("junior"), "junior").installment;

  return (
    <section className={`${styles.price}${compact ? ` ${styles.mobilePrice}` : ""}`} aria-label="Стоимость обучения">
      <div className={styles.priceDetails}>
        <h3>от {formatRubles(minimumPayment)} в месяц</h3>
        <p>Тариф Junior: индивидуальные занятия с опытным наставником, персональный подход к обучению и работа над реальными проектами</p>
        <a className={styles.tariffsLink} data-main-nav="tariffs" href="/tariffs">доступные выгоды</a>
      </div>
      <ul className={styles.terms}>
        {priceTerms.map(({ key, text }) => (
          <li key={key}><span className={styles.termCheck} aria-hidden="true">✓</span><span>{text}</span></li>
        ))}
      </ul>
    </section>
  );
}

const applicationSteps = [
  "Свяжемся с вами в удобное для вас время и ответим на вопросы об обучении",
  "Договоримся, в какой день и во сколько провести бесплатное занятие",
  "Бесплатное занятие займёт 45 минут. После него вы решите, учиться ли дальше",
  "После оплаты абонемента откроем доступ к личному кабинету на платформе",
];

export function HomeApplicationDetails() {
  return (
    <section className={styles.application} aria-labelledby="home-application-next">
      <div className={styles.applicationTitle}>
        <h3 id="home-application-next">От заявки до учёбы</h3>
      </div>
      <ol className={styles.applicationSteps}>
        {applicationSteps.map((step, index) => (
          <li key={step}>
            <span aria-hidden="true">({index + 1})</span>
            <p>{step}</p>
          </li>
        ))}
      </ol>
      <div className={styles.direct}>
        <p>Напишите или позвоните сами</p>
        <a href="https://t.me/innoprog_admin">
          <div className={styles.contactIcon} aria-hidden="true"><MynauiTelegram /></div>
          <span><strong>написать в Telegram</strong><small>@innoprog_admin</small></span>
        </a>
        <a href="tel:+79586067980">
          <div className={styles.contactIcon} aria-hidden="true"><TablerPhoneCall /></div>
          <span><strong>+7 (958) 606-79-80</strong><small>будни с 09:00 до 21:00 по Москве</small></span>
        </a>
      </div>
    </section>
  );
}
