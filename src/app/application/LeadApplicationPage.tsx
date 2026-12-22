"use client";
import { LeadSubmitLabel } from "../components/LeadSubmitLabel";
import { LeadPhoneField } from "../components/LeadPhoneField";
import { isCompleteLeadPhone, leadPhoneNumber } from "../leadPhone";
import { CaptchaNotice } from "../components/CaptchaNotice";
import { CONTACT_HOURS, CONTACT_RESPONSE_TIME } from "../contactHours";
import { rememberApplicationSuccess } from "../analytics";
import { AdvertisingConsent } from "../components/AdvertisingConsent";
import { applicationSuccessHref } from "../applicationSuccess";
import { postApplicationRequest } from "../leadApplication";
import { courseDirectionForPath } from "../courseApplications";
import { ADULT_COURSE_LINKS } from "../courseNavigation";
import { isStandaloneTrialEntry, type CourseLeadEntry } from "../courseLeadEntries";

import { useRouter } from "next/navigation";
import { FormEvent, useRef, useState } from "react";
import { YandexSmartCaptcha, type YandexSmartCaptchaHandle } from "../components/YandexSmartCaptcha";


type LeadPayload = {
  name: string;
  phone: string;
  email: string;
  question: string;
  personal_data_consent: boolean;
  advertising_consent: boolean;
};

function isValidLead(payload: LeadPayload) {
  return (
    payload.name.trim().length >= 2 &&
    isCompleteLeadPhone(payload.phone) &&
    (!payload.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email))
  );
}

function getApplicationSourcePage(): string {
  const application = new URL(window.location.href);
  if (application.searchParams.get("type") === "course-selection" || !document.referrer) return application.href;

  const source = new URL(document.referrer);
  const starter = source.pathname.startsWith("/free-courses/") && courseDirectionForPath(source.pathname);
  return source.origin === application.origin && (starter || ADULT_COURSE_LINKS.some(({ href }) => href === source.pathname))
    ? source.href
    : application.href;
}

async function sendApplication(payload: LeadPayload, captchaToken: string, sourcePage: string, entry?: CourseLeadEntry): Promise<void> {
  const response = await postApplicationRequest({
    ...payload,
    captcha_token: captchaToken,
    source_page: sourcePage,
    form_id: "standalone-application",
    offer_variant: "standard",
  });
  const result = await response.json().catch(() => ({ error: null }));

  if (response.ok && result.ok) {
    rememberApplicationSuccess("standalone-application", new URL(sourcePage).pathname, entry);
    return;
  }

  throw new Error(result.error || "application-request-failed");
}

const BENEFITS = [
  "Бесплатное вводное занятие с преподавателем",
  "Ответы на вопросы о программе и формате обучения",
  "Подбор подходящего направления и тарифа",
  "Рекомендации по старту в IT-профессии",
];

export default function LeadApplicationPage() {
  const router = useRouter();
  const smartCaptchaRef = useRef<YandexSmartCaptchaHandle>(null);
  const [phone, setPhone] = useState("");
  const [isConsentChecked, setIsConsentChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!isConsentChecked) {
      setError("Подтвердите согласие на обработку персональных данных");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get("name") || "").trim(),
      phone: leadPhoneNumber(String(formData.get("phone") || "")),
      email: String(formData.get("email") || "").trim(),
      question: String(formData.get("question") || "").trim(),
      personal_data_consent: true,
      advertising_consent: formData.get("advertising_consent") === "on",
    };

    if (!isValidLead(payload)) {
      setError("Заполните имя, российский номер телефона и проверьте почту");
      return;
    }

    setIsSubmitting(true);

    try {
      const captchaToken = await smartCaptchaRef.current?.requestToken();
      if (!captchaToken) throw new Error("captcha-failed");
      const sourcePage = getApplicationSourcePage();
      const params = new URLSearchParams(window.location.search);
      const type = params.get("type") === "course-selection" ? "course-selection" : "trial";
      const entryParam = params.get("entry");
      const entry = type === "trial" && isStandaloneTrialEntry(entryParam) ? entryParam : undefined;
      await sendApplication(payload, captchaToken, sourcePage, entry);
      router.replace(applicationSuccessHref(type, new URL(sourcePage).pathname, entry));
    } catch (submitError) {
      setError(
        submitError instanceof Error && submitError.message === "captcha-closed"
          ? "Проверка не завершена. Пройдите капчу и отправьте заявку ещё раз"
          : "Не удалось отправить заявку. Проверьте данные и попробуйте еще раз",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <main className="site-application-page">
      <YandexSmartCaptcha ref={smartCaptchaRef} />
      <section className="site-application-card" aria-labelledby="application-title">
        <div className="site-application-topline">
          <a className="site-application-back" href="/">← главная</a>
          <span className="site-application-crumb">заявка</span>
        </div>
        <div className="site-application-layout">
          <div className="site-application-intro">
            <img className="site-application-logo" src="/logo_white_and_black.svg" alt="ИННОПРОГ Education" />
            <h1 id="application-title">Бесплатное занятие</h1>
            <p className="site-application-lead">Познакомьтесь с форматом обучения и получите ответы на вопросы</p>
            <ul className="site-application-benefits">
              {BENEFITS.map((benefit) => (
                <li key={benefit}>
                  <span aria-hidden="true">✓</span>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
          <form className="site-application-form" onSubmit={handleSubmit}>
            <h2>Оставьте заявку</h2>
            <p>{CONTACT_HOURS}<br />{CONTACT_RESPONSE_TIME}</p>
            <div className="site-application-fields">
              <input aria-label="Ваше имя" autoComplete="name" name="name" placeholder="Ваше имя" type="text" />
              <LeadPhoneField value={phone} onValueChange={setPhone} />
              <input aria-label="Почта" autoComplete="email" inputMode="email" name="email" placeholder="Почта" type="email" />
              <input aria-label="Ваш вопрос" name="question" placeholder="Ваш вопрос" type="text" />
            </div>
            <label className="site-application-consent">
              <input className="site-application-checkbox" checked={isConsentChecked} onChange={(event) => setIsConsentChecked(event.target.checked)} type="checkbox" />
              <span>
                Я даю <a href="/consent" rel="noopener noreferrer" target="_blank">согласие на обработку персональных данных</a>
              </span>
            </label>
            <AdvertisingConsent className="site-application-consent" disabled={isSubmitting} />
            {error ? <p className="site-application-error" role="alert">{error}</p> : null}
            <button className="site-application-submit" aria-busy={isSubmitting} disabled={!isConsentChecked || isSubmitting} type="submit">
              <LeadSubmitLabel pending={isSubmitting} />
            </button>
            <CaptchaNotice />
          </form>
        </div>
      </section>
    </main>
  );
}
