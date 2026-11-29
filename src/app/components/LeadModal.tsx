"use client";

import { CONTACT_HOURS, CONTACT_RESPONSE_TIME } from "../contactHours";
import type { FormEvent, ReactNode } from "react";
import { AdvertisingConsent } from "./AdvertisingConsent";
import { CallbackTimePicker } from "./CallbackTimePicker";
import { CaptchaNotice } from "./CaptchaNotice";
import { LeadPhoneField } from "./LeadPhoneField";
import { LeadSheetControls, leadSheetClassName } from "./LeadSheetControls";
import { LeadSubmitLabel } from "./LeadSubmitLabel";
import type { LeadPayload } from "../leadApplication";

type Props = {
  state: "closed" | "form";
  onClose: () => void;
  onHome: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  draft?: Partial<LeadPayload>;
  consent: boolean;
  submitDisabled?: boolean;
  onToggleConsent: () => void;
  pending: boolean;
  error: string;
  subtitle?: ReactNode;
  title?: string;
  showCallback?: boolean;
};

export function LeadModal({
  state, onClose, onHome, onSubmit, draft = {}, consent, submitDisabled = false,
  onToggleConsent, pending, error,
  title = "Записаться на обучение", showCallback = false,
  subtitle = <>{CONTACT_HOURS}<br />{CONTACT_RESPONSE_TIME}</>,
}: Props) {
  return (
    <div
      aria-hidden={state === "closed"}
      className={[
        "site-lead-modal",
        state === "closed" ? "site-lead-modal--closed" : "",
      ].filter(Boolean).join(" ")}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      role="presentation"
    >
      <section
        aria-label={title}
        aria-modal="true"
        className={`site-lead-modal__card ${leadSheetClassName}`}
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        tabIndex={-1}
      >
        <LeadSheetControls open={state !== "closed"} onClose={onClose} />
        <div className="site-lead-modal__top">
          <div className="site-lead-modal__brand">
            <button className="site-lead-modal__back" onClick={onClose} type="button">
              <svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5m7-7-7 7 7 7" />
              </svg>
              <span>назад</span>
            </button>
            <img alt="ИННОПРОГ Education" title="ИННОПРОГ Education" className="site-lead-modal__logo" src="/logo_white_and_black.svg" />
          </div>
          <div className="site-lead-modal__crumbs">
            <button
              onClick={onHome}
              type="button"
            >
              главная
            </button>
            <span aria-hidden="true">/</span>
            <strong>заявка</strong>
          </div>
        </div>

        <form key={state} className="site-lead-modal__form" onSubmit={onSubmit}>
          <h2 className="site-lead-modal__title">{title}</h2>
          {subtitle && <p className="site-lead-modal__subtitle">{subtitle}</p>}
          <div className="site-lead-modal__fields">
            <input
              aria-label="Ваше имя"
              autoComplete="name"
              className="site-lead-modal__input"
              defaultValue={draft.name || ""}
              name="modal-name"
              placeholder="Ваше имя"
              type="text"
            />
            <LeadPhoneField
              className="site-lead-modal__input"
              defaultValue={draft.phone}
              name="modal-phone"
            />
          </div>
          {draft.email && <input type="hidden" name="modal-email" value={draft.email} />}
          {draft.question && <input type="hidden" name="modal-question" value={draft.question} />}
          {showCallback
            ? <CallbackTimePicker defaultValue={draft.callback_window} defaultTimezone={draft.callback_timezone} disabled={pending} />
            : draft.callback_window && <>
              <input type="hidden" name="callback_window" value={draft.callback_window} />
              {draft.callback_timezone && <input type="hidden" name="callback_timezone" value={draft.callback_timezone} />}
            </>}
          <label className="site-lead-modal__consent">
            <input className="site-application-checkbox" checked={consent} onChange={onToggleConsent} type="checkbox" disabled={pending} />
            <span>
              Я даю <a className="site-consent__link" href="/consent" rel="noopener noreferrer" target="_blank">согласие на обработку персональных данных</a>
            </span>
          </label>
          <AdvertisingConsent className="site-lead-modal__consent" checked={draft.advertising_consent} disabled={pending} />
          {error ? (
            <p className="site-lead-modal__error" role="alert">
              {error}
            </p>
          ) : null}
          <button
            className="site-lead-modal__submit"
            aria-busy={pending}
            disabled={!consent || pending || submitDisabled}
            type="submit"
          >
            <LeadSubmitLabel pending={pending} />
          </button>
          <CaptchaNotice />
        </form>
      </section>
    </div>
  );
}
