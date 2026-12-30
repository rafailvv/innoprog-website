"use client";
import { localPreview } from "../../preview";
import type { CourseLeadEntry } from "../../courseLeadEntries";
import { clearInlineLeadEntry, inlineLeadEntry } from "../../leadEntrySelection";
import { applicationSuccessHref } from "../../applicationSuccess";
import { postApplicationRequest } from "../../leadApplication";
import { useRouter } from "next/navigation";
import { AdvertisingConsent } from "../../components/AdvertisingConsent";
import { LeadSubmitLabel } from "../../components/LeadSubmitLabel";
import { LeadPhoneField } from "../../components/LeadPhoneField";
import { isCompleteLeadPhone, leadPhoneNumber } from "../../leadPhone";
import { CallbackTimePicker } from "../../components/CallbackTimePicker";
import { CallbackTimeReveal } from "../../components/CallbackTimeReveal";
import { CaptchaNotice } from "../../components/CaptchaNotice";
import { rememberApplicationSuccess } from "../../analytics";

import { useId, useRef, useState, type FormEvent } from "react";
import {
  YandexSmartCaptcha,
  type YandexSmartCaptchaHandle,
} from "../../components/YandexSmartCaptcha";
import { childrenCourseLinks } from "../courses/course-paths";
import styles from "./school.module.css";
import formStyles from "./form.module.css";

export default function LeadForm({ course, formId, context, presentation = "inline", entry, onChallengeVisibilityChange }: {
  course?: string;
  formId?: string;
  context?: string;
  presentation?: "inline" | "modal";
  entry?: CourseLeadEntry;
  onChallengeVisibilityChange?: (visible: boolean) => void;
}) {
  const isInline = presentation === "inline";
  const router = useRouter();
  const id = useId();
  const captcha = useRef<YandexSmartCaptchaHandle>(null);
  const inFlight = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [phone, setPhone] = useState("");
  const [personalConsent, setPersonalConsent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (localPreview || inFlight.current) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const name = String(values.get("name") || "").trim();
    const childName = String(values.get("child_name") || "").trim();
    const age = String(values.get("child_age") || "").trim();
    const normalizedPhone = leadPhoneNumber(String(values.get("phone") || ""));
    if (name.length < 2 || childName.length < 2) {
      setError("Укажите ваше имя и имя ребёнка — не меньше двух букв.");
      return;
    }
    if (!isCompleteLeadPhone(normalizedPhone)) {
      setError("Проверьте номер телефона. Укажите российский номер с кодом +7.");
      return;
    }
    if (values.get("consent") !== "on") {
      setError("Подтвердите согласие на обработку персональных данных.");
      return;
    }
    const direction = isInline && !course ? String(values.get("direction") ?? "").trim() : "";
    const message = isInline ? String(values.get("message") ?? "").trim() : "";
    inFlight.current = true;
    setPending(true);
    setError("");
    try {
      const token = await captcha.current?.requestToken();
      if (!token) throw new Error("captcha-failed");
      const type = context?.startsWith("Рассчитать") ? "pricing"
        : context?.startsWith("Подобрать") ? "course-selection"
        : "trial";
      const path = window.location.pathname;
      const leadEntry = isInline ? inlineLeadEntry(path) ?? "inline-trial" : entry;
      const successHref = applicationSuccessHref(type, path, leadEntry);
      const response = await postApplicationRequest({
        name,
        phone: normalizedPhone,
        email: "",
        question: [
          context,
          course,
          direction && `Направление: ${direction}`,
          `Имя ребёнка: ${childName}`,
          `Возраст ребёнка: ${age}`,
          message && `Пожелания: ${message}`,
        ].filter(Boolean).join("\n"),
        callback_window: isInline ? values.get("callback_window") ?? undefined : undefined,
        callback_timezone: isInline ? values.get("callback_timezone") ?? undefined : undefined,
        personal_data_consent: true,
        advertising_consent: values.get("advertising_consent") === "on",
        captcha_token: token,
        offer_variant: "standard",
        source_page: window.location.href,
        form_id: formId || (course ? "children-course-application" : "children-school-application"),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error("request-failed");
      rememberApplicationSuccess(formId || (course ? "children-course-application" : "children-school-application"), path, leadEntry);
      if (isInline) clearInlineLeadEntry();
      form.reset();
      setPhone("");
      router.push(successHref);
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message === "captcha-script-failed"
          ? "Не удалось загрузить проверку безопасности. Обновите страницу и попробуйте снова."
          : cause instanceof Error && cause.message === "captcha-timeout"
          ? "Проверка безопасности не завершена. Попробуйте снова или обновите страницу."
          : cause instanceof Error && cause.message.startsWith("captcha-")
          ? "Проверка безопасности не завершена. Пройдите капчу и попробуйте снова."
          : "Не удалось отправить заявку. Попробуйте ещё раз или напишите нам в Telegram.",
      );
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }
  return (
    <form data-child-course-form={isInline ? "" : undefined} className={formStyles.form} onSubmit={submit} aria-busy={pending} aria-label={context || "Заявка на бесплатное занятие"}>
      {!localPreview && <YandexSmartCaptcha ref={captcha} onChallengeVisibilityChange={onChallengeVisibilityChange} />}
      <div className={formStyles.fields}>
        <label className={formStyles.field}>
          <span>Ваше имя <span aria-hidden="true">*</span></span>
          <input name="name" placeholder="Как к вам обращаться" autoComplete="name" minLength={2} maxLength={100} required disabled={pending} />
        </label>
        <label className={formStyles.field}>
          <span>Имя ребёнка <span aria-hidden="true">*</span></span>
          <input name="child_name" placeholder="Как зовут ребёнка" autoComplete="off" minLength={2} maxLength={100} required disabled={pending} />
        </label>
        <label className={formStyles.field}>
          <span>Возраст ребёнка <span aria-hidden="true">*</span></span>
          <input name="child_age" type="number" step="any" placeholder="От 9 до 17 лет" inputMode="numeric" required disabled={pending} />
        </label>
        <label className={formStyles.field}>
          <span>Номер телефона <span aria-hidden="true">*</span></span>
          <LeadPhoneField required disabled={pending} value={phone} onValueChange={setPhone} />
        </label>
        {isInline && (
          <>
            <CallbackTimeReveal phone={phone}><CallbackTimePicker disabled={pending} /></CallbackTimeReveal>
            <label className={`${formStyles.field} ${formStyles.fullWidth}`}>
              <span>Направление</span>
              {course ? <input name="direction" value={course.replace(/^Запись на курс\s*/, "")} readOnly /> : (
                <select name="direction" defaultValue="Помогите подобрать курс" disabled={pending}>
                  <option>Помогите подобрать курс</option>
                  {childrenCourseLinks.map((item) => <option key={item.href}>{item.label}</option>)}
                </select>
              )}
            </label>
            <label className={`${formStyles.field} ${formStyles.fullWidth}`}>
              <span>Пожелания или вопрос</span>
              <textarea name="message" rows={3} maxLength={1500} placeholder={formId === "children-repetitor-po-informatike" ? "Например, 8 класс, нужна помощь с системами счисления" : "Что интересно ребёнку? Есть ли опыт? Когда удобно заниматься?"} disabled={pending} />
            </label>
          </>
        )}
      </div>
      <label className={formStyles.consent}>
        <input className="site-application-checkbox" type="checkbox" name="consent" required checked={personalConsent} onChange={(event) => setPersonalConsent(event.target.checked)} disabled={pending} />
        <span>Я даю <a href="/consent" target="_blank" rel="noreferrer">согласие на обработку персональных данных</a> и принимаю <a href="/privacy" target="_blank" rel="noreferrer">политику конфиденциальности</a></span>
      </label>
      <AdvertisingConsent className={formStyles.consent} disabled={pending} />
      {error ? <p id={`${id}-error`} role="alert" className={formStyles.error}>{error}{" "}<a href="https://t.me/innoprog_admin" target="_blank" rel="noreferrer">Написать в Telegram</a></p> : null}
      <button className={`${styles.button} ${formStyles.submit}`} type="submit" aria-busy={pending} disabled={localPreview || pending || !personalConsent} aria-describedby={error ? `${id}-error` : undefined}><LeadSubmitLabel label="Отправить" pending={pending} /></button>
      {localPreview ? <small className={formStyles.preview}>В режиме предпросмотра отправка отключена</small> : <CaptchaNotice dark />}
    </form>
  );
}
