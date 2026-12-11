"use client";

import { ArrowDownRight, ArrowUpRight, BriefcaseBusiness, CreditCard, ReceiptText } from "lucide-react";
import { useState } from "react";
import { FREE_COURSES_LINK } from "../../app/courseNavigation";
import { CoursePricingLead } from "./CoursePricingLead";
import { coursePlanPrice, coursePromoLabel, courseTariffHref, formatRubles, INSTALLMENT_MONTHS, courseTaxBenefitLabel, type CourseTariffKey } from "./standardCoursePricing";
import { useCoursePromoDate } from "./useCoursePromoDate";
import styles from "./CoursePricing.module.css";

const banks = [
  ["alfa", "Альфа-Банк"],
  ["sber", "Сбер"],
  ["tbank", "Т-Банк"],
] as const;

export function CoursePricingOverview({ course, compact = false }: { course: CourseTariffKey; compact?: boolean }) {
  const [leadOpen, setLeadOpen] = useState(false);
  const promoThrough = useCoursePromoDate();
  const junior = coursePlanPrice(course, "junior");
  const monthlyTariffsHref = `${courseTariffHref(course)}?payment=monthly`;

  return (
    <section
      aria-labelledby="course-pricing-heading"
      className={compact ? `${styles.overview} ${styles.overviewCompact}` : styles.overview}
      data-course-pricing-overview
      data-name="тариф"
      id="course-section-price"
    >
      <div className={styles.overviewContent}>
        <h2 id="course-pricing-heading">Стоимость курса</h2>
        <p className={styles.overviewIntro}>
          Тариф Junior на {junior.months} месяцев. Оплата сразу,<br />в рассрочку или <a className={styles.overviewMonthlyLink} data-course-tariffs-link data-monthly-tariffs-link href={monthlyTariffsHref}>помесячно</a>.<br />Первое занятие бесплатно
        </p>
        <div className={styles.overviewPrice}>
          <div className={styles.bankLogos}>
            {banks.map(([slug, name]) => (
              <img key={slug} src={`/pricing-banks/${slug}.png`} alt={name} width="46" height="46" loading="lazy" decoding="async" />
            ))}
          </div>
          <div>
            <div className={styles.overviewPriceTerms}>
              <del>{formatRubles(junior.regularInstallment)} / мес.</del>
              <span className={styles.overviewPromo}>{coursePromoLabel(junior.discount, promoThrough)}</span>
            </div>
            <p><span>от </span><strong>{formatRubles(junior.installment)}</strong><span> / мес.</span></p>
            <div className={styles.overviewRate}>рассрочка на {INSTALLMENT_MONTHS} месяцев</div>
          </div>
        </div>
        <dl className={styles.paymentFacts} aria-label="Стоимость обучения по тарифу Junior">
          <div><dt>За {INSTALLMENT_MONTHS} платежей</dt><dd>{formatRubles(junior.installment * INSTALLMENT_MONTHS)}</dd></div>
          <div><dt>Одним платежом</dt><dd>{formatRubles(junior.upfront)}</dd></div>
          <div><dt>Без рассрочки</dt><dd>{formatRubles(junior.monthly)} / мес.</dd></div>
        </dl>
        <div className={styles.overviewActions}>
          <a className={styles.freeOnDark} data-course-tariffs-link href={courseTariffHref(course)}>Посмотреть тарифы <ArrowUpRight aria-hidden="true" /></a>
          <a className={styles.tariffsLink} href={FREE_COURSES_LINK.href} data-course-free-catalog>Посмотреть бесплатно <ArrowDownRight aria-hidden="true" /></a>
        </div>
      </div>
      {!compact && <img className={styles.coins} src="/course-pricing-coins.webp" width="1000" height="667" alt="" loading="lazy" decoding="async" />}
      <ul className={styles.overviewBenefits} aria-label="Условия оплаты">
        <li>
          <CreditCard aria-hidden="true" />
          <span>
            Доступна <a className={styles.overviewMonthlyLink} data-course-tariffs-link data-monthly-tariffs-link href={monthlyTariffsHref}>помесячная оплата без рассрочки</a>
          </span>
        </li>
        <li><ReceiptText aria-hidden="true" /><span>{courseTaxBenefitLabel(course)}</span></li>
        <li><BriefcaseBusiness aria-hidden="true" /><span>Оплата через работодателя, свою компанию или ИП, <button className={styles.textButton} type="button" data-course-employer-application aria-haspopup="dialog" onClick={() => setLeadOpen(true)}>оставить заявку</button></span></li>
      </ul>
      {leadOpen && <CoursePricingLead course={course} onClose={() => setLeadOpen(false)} />}
    </section>
  );
}
