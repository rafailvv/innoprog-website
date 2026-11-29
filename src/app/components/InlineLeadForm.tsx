"use client";
import { AdvertisingConsent } from "./AdvertisingConsent";
import { LEGAL_LINKS } from "../legalLinks";
import { LeadSubmitLabel } from "./LeadSubmitLabel";

import { LeadPhoneField } from "./LeadPhoneField";
import { useState } from "react";
import { CallbackTimePicker } from "./CallbackTimePicker";
import { CallbackTimeReveal } from "./CallbackTimeReveal";
import { CaptchaNotice } from "./CaptchaNotice";
import styles from "./InlineLeadForm.module.css";

function Consent({ showPrivacyPolicy }: { showPrivacyPolicy: boolean }) {
  return (
    <div className={`site-consent ${styles.consent}`} data-consent-toggle role="checkbox" aria-checked="false" tabIndex={0}>
      <span className={`site-consent__box ${styles.box}`}>
        <span className="site-consent__border" />
        <svg className="site-consent__check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5 10 17l9-10" fill="none" /></svg>
      </span>
      <span>
        Я даю <a className="site-consent__link" href="/consent" target="_blank" rel="noreferrer">согласие на обработку персональных данных</a>
        {showPrivacyPolicy && (
          <> и принимаю <a className="site-consent__link" href={LEGAL_LINKS.privacy} target="_blank" rel="noreferrer">политику конфиденциальности</a></>
        )}
      </span>
    </div>
  );
}

export function InlineLeadForm({ course = false, separateCaptchaNotice = false, submitId }: { course?: boolean; separateCaptchaNotice?: boolean; submitId?: string }) {
  const [phone, setPhone] = useState("");
  return (
    <form className={`${styles.form}${course ? ` ${styles.course}` : ""}`} data-inline-lead-form data-course-lead-form={course ? "" : undefined} onSubmit={(event) => event.preventDefault()} onReset={() => setPhone("")}>
      <div className={styles.fields}>
        <input name="name" aria-label="Ваше имя" autoComplete="name" placeholder="Ваше имя" />
        <LeadPhoneField value={phone} onValueChange={setPhone} />
      </div>
      <CallbackTimeReveal phone={phone}><CallbackTimePicker /></CallbackTimeReveal>
      {course ? <div className={styles.fields}>
        <input name="email" aria-label="Почта" autoComplete="email" type="email" placeholder="Почта" />
        <input name="question" aria-label="Ваш вопрос" placeholder="Ваш вопрос" type="text" />
      </div> : null}
      <div className="site-consent-group">
        <Consent showPrivacyPolicy={!course} />
        <AdvertisingConsent className={styles.consent} formalWording={!course} />
      </div>
      <button id={submitId} className={`${styles.submit}${course ? " site-course-lead-submit" : ""}`} data-name="кнопки пд" type="submit" disabled aria-disabled="true"><LeadSubmitLabel /></button>
      {!separateCaptchaNotice && <CaptchaNotice />}
    </form>
  );
}
