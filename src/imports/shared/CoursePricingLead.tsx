"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { rememberApplicationSuccess } from "../../app/analytics";
import { applicationSuccessHref } from "../../app/applicationSuccess";
import { AdvertisingConsent } from "../../app/components/AdvertisingConsent";
import { CaptchaNotice } from "../../app/components/CaptchaNotice";
import { LeadConsentText } from "../../app/components/LeadConsentText";
import { LeadPhoneField } from "../../app/components/LeadPhoneField";
import { YandexSmartCaptcha, type YandexSmartCaptchaHandle } from "../../app/components/YandexSmartCaptcha";
import { getLeadPayload, isLeadPayloadValid, postApplicationRequest } from "../../app/leadApplication";
import { COURSE_PRICING_FORM_ID, coursePayers, courseTariffName, type CourseTariffKey } from "./standardCoursePricing";
import styles from "./CoursePricing.module.css";

export function CoursePricingLead({ course, onClose }: {
  course?: CourseTariffKey;
  onClose: () => void;
}) {
  const router = useRouter();
  const captcha = useRef<YandexSmartCaptchaHandle>(null);
  const submitting = useRef(false);
  const [payer, setPayer] = useState<keyof typeof coursePayers>("company");
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const trigger = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent || submitting.current) return;

    const { name, phone, advertising_consent } = getLeadPayload(event.currentTarget);
    if (!isLeadPayloadValid({ name, phone })) {
      setError("Проверьте имя и номер телефона. После +7 должно быть 10 цифр.");
      return;
    }

    submitting.current = true;
    setPending(true);
    setError("");

    try {
      const token = await captcha.current?.requestToken();
      if (!token) throw new Error("captcha-failed");
      const path = window.location.pathname;
      const entry = path.startsWith("/tariffs/") ? "tariff-employer" : "employer-pricing";
      const successHref = applicationSuccessHref("employer-pricing", path, entry);
      const response = await postApplicationRequest({
        name,
        phone,
        personal_data_consent: true,
        advertising_consent,
        captcha_token: token,
        source_page: window.location.href,
        form_id: COURSE_PRICING_FORM_ID,
        pricing: { course, payer },
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) throw new Error("pricing-application-failed");
      rememberApplicationSuccess(COURSE_PRICING_FORM_ID, path, entry);
      router.push(successHref);
    } catch (cause) {
      setError(cause instanceof Error && cause.message === "captcha-closed"
        ? "Чтобы отправить заявку, пройдите проверку и попробуйте ещё раз."
        : "Не удалось отправить заявку. Попробуйте ещё раз.");
      submitting.current = false;
      setPending(false);
    }
  }

  function keepTabInside(event: KeyboardEvent<HTMLDivElement>) {
    if (pending || event.key !== "Tab") return;
    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
      "a[href], button:not([disabled]), input:not([disabled])",
    )).filter((control) => !(control instanceof HTMLInputElement && control.type === "radio" && !control.checked));
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  return (
    <Dialog.Root modal={false} open onOpenChange={(open) => {
      if (!open && !pending) onClose();
    }}>
      <Dialog.Portal>
        <div className={styles.overlay} data-pending={pending || undefined} aria-hidden="true" />
        <Dialog.Content data-course-application-dialog
          aria-modal="true"
          className={styles.dialog}
          data-pending={pending || undefined}
          onClick={(event) => event.stopPropagation()}
          onCloseAutoFocus={(event) => event.preventDefault()}
          onEscapeKeyDown={(event) => { if (pending) event.preventDefault(); }}
          onFocusOutside={(event) => event.preventDefault()}
          onKeyDown={keepTabInside}
        >
          <Dialog.Close asChild>
            <button type="button" className={styles.dialogClose} disabled={pending} aria-label="Закрыть">
              <X size={21} />
            </button>
          </Dialog.Close>
          <Dialog.Title className={styles.dialogTitle}>Оставить заявку</Dialog.Title>
          <Dialog.Description className={styles.dialogDescription}>
            {course && `${courseTariffName(course)}. `}Свяжемся с вами и подскажем, как оформить оплату.
          </Dialog.Description>
          <form className={styles.form} onSubmit={submit}>
            <label className={styles.fieldLabel}>
              Имя
              <input autoComplete="name" disabled={pending} maxLength={100} minLength={2} name="name" placeholder="Например, Анна" required />
            </label>
            <div className={styles.fieldLabel}>
              Контактный телефон
              <LeadPhoneField className={styles.phone} disabled={pending} required />
            </div>
            <fieldset className={styles.payBy} disabled={pending}>
              <legend>Кто оплатит обучение?</legend>
              <div className={styles.payerOptions}>
                {([
                  ["self", "За свой счёт"],
                  ["company", "Работодатель / компания / ИП"],
                ] as const).map(([value, label]) => (
                  <label key={value}>
                    <input type="radio" name="payer" value={value} checked={payer === value} onChange={() => setPayer(value)} />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className={styles.consent}>
              <input className="site-application-checkbox" type="checkbox" checked={consent} disabled={pending} onChange={(event) => setConsent(event.target.checked)} required />
              <span><LeadConsentText includePrivacy /></span>
            </label>
            <AdvertisingConsent className={styles.consent} disabled={pending} />
            {error && <p className={styles.error} role="alert">{error}</p>}
            <button className={styles.primary} disabled={!consent || pending} type="submit">
              {pending ? "Отправляем…" : "Отправить заявку"}
            </button>
            <CaptchaNotice />
          </form>
          <YandexSmartCaptcha ref={captcha} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
