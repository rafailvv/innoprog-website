import type { Metadata } from "next";
import { applicationOffer } from "../../applicationSuccess";
import { ArrowUpRight } from "lucide-react";
import { SvedenHeader } from "../../sveden/SvedenHeader";
import { ReturnCountdown } from "./ReturnCountdown";
import styles from "./success.module.css";

export const applicationSuccessMetadata: Metadata = {
  title: "Заявка отправлена",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

const enrollmentDescription = "Мы получили вашу заявку на обучение.";

const descriptions = {
  trial: "Мы получили вашу заявку на бесплатное занятие.",
  consultation: "Мы получили вашу заявку на консультацию.",
  "course-selection": "Мы получили вашу заявку на подбор курса.",
  enrollment: enrollmentDescription,
  "course-enrollment": enrollmentDescription,
  "story-enrollment": enrollmentDescription,
  pricing: "Мы получили вашу заявку на расчёт стоимости.",
  "employer-pricing": "Мы получили вашу заявку. Свяжемся с вами по указанному номеру и расскажем, как оплатить обучение.",
} as const;

export type ApplicationSuccessSearchParams = Promise<{ type?: string | string[] }>;

export function ApplicationSuccess({ type, returnHref = "/" }: { type?: string | string[]; returnHref?: string }) {
  const applicationType = typeof type === "string" && Object.hasOwn(descriptions, type)
    ? type as keyof typeof descriptions
    : "trial";
  const isEmployerPricing = applicationType === "employer-pricing";
  const offer = isEmployerPricing ? null : applicationOffer(applicationType);

  return (
    <div className={styles.page}>
      <div className={styles.header}><SvedenHeader /></div>
      <main className={styles.main}>
        <section className={styles.card} aria-labelledby="application-success-title">
          <div className={styles.content}>
            <h1 id="application-success-title">Спасибо за&nbsp;заявку</h1>
            <p className={styles.description}>{descriptions[applicationType]}{!isEmployerPricing && " Скоро свяжемся с вами и расскажем о следующих шагах"}</p>
            {offer && (
              <div className={styles.offer}>
                <strong className={styles.discount}>+{offer.discount_percent}%</strong>
                <div className={styles.offerDetails}>
                  <p>Дополнительная скидка на обучение</p>
                  <div className={styles.promo}>
                    <span>Промокод</span>
                    <strong>{offer.promo_code}</strong>
                  </div>
                </div>
              </div>
            )}
            <a className={styles.homeLink} href={returnHref}>
              {returnHref === "/" ? "На главную" : returnHref === "/children" ? "К детским курсам" : "На страницу курса"}
              <ArrowUpRight aria-hidden="true" size={16} />
            </a>
          </div>
          <ReturnCountdown href={returnHref} />
        </section>
      </main>
    </div>
  );
}
