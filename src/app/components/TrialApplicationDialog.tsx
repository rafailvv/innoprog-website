"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { applicationSuccessHref } from "../applicationSuccess";
import { getLeadPayload, isLeadPayloadValid, sendLeadApplication } from "../leadApplication";
import { leadEntryForTrigger } from "../leadEntrySelection";
import { LeadModal } from "./LeadModal";
import { YandexSmartCaptcha, type YandexSmartCaptchaHandle } from "./YandexSmartCaptcha";
import "../../styles/adult-pages.css";

export default function TrialApplicationDialog({ trigger, onClose }: { trigger: HTMLElement; onClose: () => void }) {
  const router = useRouter();
  const wrapper = useRef<HTMLDivElement>(null);
  const captcha = useRef<YandexSmartCaptchaHandle>(null);
  const inFlight = useRef(false);
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = wrapper.current?.querySelector<HTMLElement>('[role="dialog"]');
    dialog?.focus({ preventScroll: true });

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;

      const controls = Array.from(dialog?.querySelectorAll<HTMLElement>(
        "button:not([disabled]), input:not([disabled]), a[href], [tabindex='0']",
      ) ?? []).filter((control) => control.getClientRects().length > 0);
      const first = controls[0];
      const last = controls.at(-1);
      if (!first || !last) return;
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = previousOverflow;
      trigger.focus({ preventScroll: true });
    };
  }, [onClose, trigger]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent || inFlight.current) return;
    const payload = getLeadPayload(event.currentTarget);
    if (!isLeadPayloadValid(payload)) {
      setError("Заполните имя и российский номер телефона");
      return;
    }

    inFlight.current = true;
    setPending(true);
    setError("");
    try {
      const token = await captcha.current?.requestToken();
      if (!token) throw new Error("captcha-failed");
      const type = trigger.dataset.applicationPurpose === "course-selection" ? "course-selection" : "trial";
      const entry = leadEntryForTrigger(trigger);
      const successHref = applicationSuccessHref(type, window.location.pathname, entry);
      await sendLeadApplication({
        ...payload,
        personal_data_consent: true,
      }, token, "site-trial-application", undefined, undefined, entry);
      onClose();
      router.push(successHref);
    } catch (cause) {
      inFlight.current = false;
      setPending(false);
      setError(cause instanceof Error && cause.message === "captcha-closed"
        ? "Проверка не завершена. Пройдите капчу и отправьте заявку ещё раз"
        : "Не удалось отправить заявку. Проверьте данные и попробуйте ещё раз");
    }
  }

  return (
    <div className={consent ? "site-shell--consent-checked" : undefined} ref={wrapper}>
      <LeadModal
        state="form"
        title="Записаться на бесплатное занятие"
        onClose={onClose}
        onHome={() => { onClose(); router.push("/"); }}
        onSubmit={submit}
        consent={consent}
        onToggleConsent={() => setConsent((checked) => !checked)}
        pending={pending}
        error={error}
      />
      <YandexSmartCaptcha ref={captcha} />
    </div>
  );
}
