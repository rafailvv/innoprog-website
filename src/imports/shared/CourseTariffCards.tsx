"use client";

import { ArrowLeft, ArrowRight, BriefcaseBusiness, Check, Minus, ReceiptText } from "lucide-react";
import { useEffect, useState } from "react";
import { EducationLicenseLink } from "../../app/components/EducationLicenseLink";
import { FREE_COURSES_LINK } from "../../app/courseNavigation";
import { CoursePricingLead } from "./CoursePricingLead";
import {
  adultCoursePrices, COURSE_INTERNSHIP_LABEL, coursePlanKeys, coursePlanPrice, coursePlans, coursePromoLabel,
  courseTariffKeys, courseTariffHref, courseTariffName, courseTaxBenefitLabel, formatRubles, INSTALLMENT_MONTHS, LESSONS_PER_MONTH, lowestInstallmentCourse, trainingDuration,
  type CoursePaymentMode, type CoursePlanKey, type CourseTariffKey,
} from "./standardCoursePricing";
import professionalPrograms from "./professionalPrograms.json";
import { useCoursePromoDate } from "./useCoursePromoDate";
import styles from "./CoursePricing.module.css";

const standardFeatures = [
  "Доступ к учебной платформе ИННОПРОГ",
  "Проектная практика по программе",
  "Домашние задания и проверка кода преподавателем",
  "Ежедневная поддержка куратора в чате",
  "Записи занятий навсегда",
  "Диплом ИТ-школы ИННОПРОГ о прохождении курса",
  "Диплом о профессиональной переподготовке",
];

const careerFeatures = [
  "HR-консультации и подготовка резюме с HR-специалистом",
  "Английский для работы в IT: техническая документация, переписка и собеседования",
  "Подготовка к техническим собеседованиям и 2 тестовых собеседования",
];

const summaryDescriptions: Record<CoursePlanKey, string> = {
  junior: "Освойте базовые навыки выбранной профессии на индивидуальных занятиях, решайте практические задачи и соберите проекты для портфолио",
  middle: "Пройдите базовую программу, углубите навыки на дополнительных модулях и подготовьтесь к поиску работы с помощью карьерных консультаций",
};

const courseDescriptions: Record<CourseTariffKey, Record<CoursePlanKey, string>> = {
  python: {
    junior: "Начните с основ Python, научитесь работать с базами данных и создайте серверную часть веб-приложения для портфолио",
    middle: "Научитесь строить распределённые сервисы с gRPC и Kafka, оптимизировать PostgreSQL и делать API устойчивее к сбоям",
  },
  dataScience: {
    junior: "Освойте Python для анализа данных, научитесь готовить наборы данных и проверять, насколько хорошо модели решают поставленную задачу",
    middle: "Научитесь прогнозировать по временным рядам, строить рекомендательные системы и объяснять результаты моделей на практике",
  },
  frontend: {
    junior: "Освойте вёрстку и JavaScript, научитесь собирать интерактивные интерфейсы на React и подготовьте проекты для портфолио",
    middle: "Развивайте проекты на Next.js, настройте серверный рендеринг и научитесь проверять работу интерфейсов в Playwright и Storybook",
  },
  dataAnalyst: {
    junior: "Научитесь формулировать задачи бизнеса, получать данные с помощью SQL и превращать результаты анализа в понятные отчёты и дашборды",
    middle: "Углубите продуктовую аналитику: оценивайте эффект изменений, прогнозируйте LTV и автоматизируйте подготовку данных с dbt",
  },
  cpp: {
    junior: "Освойте синтаксис C++, научитесь разбивать задачу на компоненты и собирать программы, которые удобно проверять и дорабатывать",
    middle: "Научитесь писать многопоточный код, находить узкие места с помощью профилирования и разрабатывать сетевые приложения на Boost.Asio",
  },
  mobileDeveloper: {
    junior: "Начните с Dart и Flutter, научитесь создавать экраны и переходы и соберите мобильное приложение для iOS и Android",
    middle: "Адаптируйте приложения для планшетов, подключайте нативные плагины на Swift и Kotlin и решайте конфликты синхронизации данных",
  },
  unrealEngine: {
    junior: "Освойте редактор Unreal Engine, научитесь создавать игровые уровни и механики и соберите собственный игровой прототип",
    middle: "Добавьте в игру сетевое взаимодействие и систему способностей, научитесь настраивать процедурную генерацию и сохранять прогресс игрока",
  },
  java: {
    junior: "Освойте основы Java, научитесь писать серверный код и работать с данными, а затем соберите приложение для портфолио",
    middle: "Разрабатывайте микросервисы на Spring Cloud и Kafka, проверяйте их в Testcontainers и отслеживайте работу сервисов с OpenTelemetry",
  },
  mlEngineer: {
    junior: "Научитесь готовить данные, обучать и оценивать модели и интегрировать машинное обучение в работающее приложение на Python",
    middle: "Ускоряйте выполнение моделей, собирайте приложения на основе LLM с RAG и отслеживайте качество моделей после запуска",
  },
};

function TariffFeature({ text, included = true, emphasized = false }: { text: string; included?: boolean; emphasized?: boolean }) {
  const Text = emphasized ? "strong" : "span";
  return (
    <li className={included ? undefined : styles.excluded}>
      {included ? <Check aria-hidden="true" /> : <Minus aria-hidden="true" />}
      <Text>{!included && <span className="sr-only">Не входит в тариф. </span>}{text}</Text>
    </li>
  );
}

function TariffCard({ course, plan, payment, promoThrough }: {
  course?: CourseTariffKey;
  plan: CoursePlanKey;
  payment: CoursePaymentMode;
  promoThrough: string;
}) {
  const featured = plan === "middle";
  const installments = payment === "installments";
  const price = coursePlanPrice(course ?? lowestInstallmentCourse(plan), plan);
  const from = course === undefined && installments ? "от " : "";
  const tariff = course ? `${courseTariffName(course)} / ${coursePlans[plan].name}` : coursePlans[plan].name;
  const { label, name } = coursePlans[plan];
  const description = (course ? courseDescriptions[course] : summaryDescriptions)[plan];

  return (
    <article className={featured ? `${styles.card} ${styles.featured}` : styles.card} data-tariff-card id={`tariff-${plan}`}>
      {featured && <p className={styles.featuredBanner}>больше всего практики</p>}
      <div className={styles.cardBody}>
        <div className={styles.cardIntro}>
          <div className={styles.planLabel}>{label}</div>
          <h2>{name}</h2>
          <p>{description}</p>
        </div>
        <div className={styles.priceBox} aria-live="polite">
          <div className={styles.weeklyBadge} data-course-promo>
            {coursePromoLabel(price.discount, promoThrough)}
          </div>
          <div className={styles.regularPrice}>
            <span className="sr-only">{installments ? "Расчётный платёж по обычной цене: " : "Обычная цена: "}</span>
            <del>{from}{formatRubles(installments ? price.regularInstallment : price.regularMonthly)} / мес.</del>
          </div>
          <div className={styles.recurring} data-tariff-monthly>{from && <span>{from}</span>}<strong>{formatRubles(installments ? price.installment : price.monthly)}</strong><span> / мес.</span></div>
          {installments && (
            <p className={styles.paymentDetail}>
              {course ? "на" : "рассрочка на"} {INSTALLMENT_MONTHS} месяцев{course && <>, всего по расчёту {formatRubles(price.installment * INSTALLMENT_MONTHS)}</>}
            </p>
          )}
          {!installments && (
            <p className={styles.paymentDetail}>
              {course ? <>за {trainingDuration(price.months)} обучения — {formatRubles(price.monthlyTotal)}</> : "без рассрочки и кредитов"}
            </p>
          )}
          {course && (
            <div className={styles.upfront}>
              <p>или <strong>{formatRubles(price.upfront)}</strong> одним платежом</p>
            </div>
          )}
        </div>
        <div className={styles.cardActions}>
          <button className={featured ? styles.primary : styles.primaryDark} type="button" aria-haspopup="dialog" data-application-open data-application-tariff={tariff} data-tariff-plan={plan}>
            Узнать подробнее <ArrowRight aria-hidden="true" />
          </button>
          <a className={styles.freeOnLight} href={FREE_COURSES_LINK.href} data-tariff-free-course>Попробовать бесплатно</a>
        </div>
        <ul className={styles.features} aria-label={`Что входит в ${name}`}>
          {course && <TariffFeature text={`${trainingDuration(price.months)} обучения, ${professionalPrograms[course][plan].hours} ак. ч.`} emphasized />}
          <TariffFeature text={`${LESSONS_PER_MONTH} индивидуальных занятия в месяц`} emphasized />
          {standardFeatures.map((text) => <TariffFeature text={text} key={text} />)}
          <TariffFeature text={COURSE_INTERNSHIP_LABEL} />
          {careerFeatures.map((text) => <TariffFeature text={text} included={featured} key={text} />)}
        </ul>
        {course && (
          <div className={featured ? styles.extensions : `${styles.extensions} ${styles.excluded}`}>
            <h3>Дополнительные модули переподготовки</h3>
            <ul className={styles.features}>
              {adultCoursePrices[course].extensions.map((text) => <TariffFeature text={text} included={featured} key={text} />)}
            </ul>
          </div>
        )}
      </div>
    </article>
  );
}

export function CourseTariffCards({ course }: { course?: CourseTariffKey }) {
  const [payment, setPayment] = useState<CoursePaymentMode>("installments");
  const [leadOpen, setLeadOpen] = useState(false);
  const promoThrough = useCoursePromoDate();

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("payment") === "monthly") {
      setPayment("monthly");
    }
  }, []);

  return (
    <section className={`${styles.comparison} ${course ? styles.comparisonCourse : styles.comparisonSummary}`} aria-labelledby="course-tariff-heading" data-course-tariff-comparison>
      {course && (
        <div className={styles.comparisonTop}>
          <a className={styles.back} data-course-tariffs-back href={`${adultCoursePrices[course].path}#course-section-price`}><ArrowLeft aria-hidden="true" /> К программе</a>
        </div>
      )}
      <header className={styles.comparisonHeading}>
        {course ? (
          <>
            <h1 id="course-tariff-heading">Тарифы курса «{courseTariffName(course)}»</h1>
            <EducationLicenseLink className={styles.license} />
          </>
        ) : (
          <div className={styles.summaryTitle}>
            <h1 id="course-tariff-heading"><span>Выгодные</span>{" "}<strong>условия оплаты</strong></h1>
            <EducationLicenseLink className={styles.summaryLicense} />
          </div>
        )}
        <details className={styles.directionMenu} data-direction-menu>
          <summary>{course ? courseTariffName(course) : "Стоимость по направлениям"}</summary>
          <nav aria-label="Стоимость обучения по направлениям">
            {courseTariffKeys.map(key => (
              <a key={key} href={courseTariffHref(key) + (payment === "monthly" ? "?payment=monthly" : "")}
                aria-current={key === course ? "page" : undefined}>
                {courseTariffName(key)}<ArrowRight size={18} aria-hidden="true" />
              </a>
            ))}
          </nav>
        </details>
        <ul className={styles.comparisonBenefits} aria-label="Условия оплаты">
          <li><ReceiptText aria-hidden="true" /> <span>{courseTaxBenefitLabel(course)}</span></li>
          <li><BriefcaseBusiness aria-hidden="true" /> <span>Оплата через работодателя, свою компанию или ИП, <button className={styles.textButton} type="button" data-course-employer-application aria-haspopup="dialog" onClick={() => setLeadOpen(true)}>оставить заявку</button></span></li>
        </ul>
        <fieldset className={styles.switch}>
          <legend className="sr-only">Способ оплаты</legend>
          <label>
            <input checked={payment === "installments"} name="course-payment" onChange={() => setPayment("installments")} type="radio" value="installments" />
            <span>Рассрочка на {INSTALLMENT_MONTHS} месяцев</span>
          </label>
          <label>
            <input checked={payment === "monthly"} name="course-payment" onChange={() => setPayment("monthly")} type="radio" value="monthly" />
            <span><span>Оплата частями <strong className={styles.switchEmphasis}>без рассрочки</strong></span></span>
          </label>
        </fieldset>
      </header>
      <div className={styles.cards} data-course-tariff-cards>
        {coursePlanKeys.map((plan) => (
          <TariffCard course={course} key={plan} payment={payment} plan={plan} promoThrough={promoThrough} />
        ))}
      </div>
      {leadOpen && <CoursePricingLead course={course} onClose={() => setLeadOpen(false)} />}
    </section>
  );
}
