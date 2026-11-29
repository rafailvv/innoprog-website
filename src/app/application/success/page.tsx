import type { Metadata } from "next";
import { applicationOffer } from "../../applicationSuccess";
import { ArrowUpRight } from "lucide-react";
import { SvedenHeader } from "../../sveden/SvedenHeader";
import { ReturnCountdown } from "./ReturnCountdown";
import styles from "./success.module.css";

export const metadata: Metadata = {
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
} as const;

export default async function ApplicationSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string | string[] }>;
}) {
  const { type } = await searchParams;
  const applicationType = typeof type === "string" && Object.hasOwn(descriptions, type)
    ? type as keyof typeof descriptions
    : "trial";
  const offer = applicationOffer(applicationType);

  return (
    <div className={styles.page}>
      <div className={styles.header}><SvedenHeader /></div>
      <main className={styles.main}>
        <section className={styles.card} aria-labelledby="application-success-title">
          <div className={styles.content}>
            <h1 id="application-success-title">Спасибо за&nbsp;заявку</h1>
            <p className={styles.description}>{descriptions[applicationType]} Скоро свяжемся с вами и расскажем о следующих шагах</p>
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
            <div className={styles.links}>
              <a href="/">На главную <ArrowUpRight aria-hidden="true" size={16} /></a>
            </div>
          </div>
          <ReturnCountdown />
        </section>
      </main>
    </div>
  );
}
