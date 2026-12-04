"use client";

import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { leadEntryForTrigger } from "../../leadEntrySelection";
import LeadForm from "./LeadForm";
import styles from "./school.module.css";

export const defaultApplicationDescription =
  "Оставьте заявку, и мы поможем подобрать направление и удобное время занятий";

export default function ChildrenApplicationDialog({
  title, description = defaultApplicationDescription, open = true, trigger, onClose, formId, course,
}: {
  title: string;
  description?: string;
  open?: boolean;
  trigger: HTMLElement | null;
  onClose: () => void;
  formId?: string;
  course?: string;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const [challengeVisible, setChallengeVisible] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  function handleChallengeVisibility(visible: boolean) {
    setChallengeVisible(visible);
    if (!visible && !dialog.current?.contains(document.activeElement)) {
      dialog.current?.focus({ preventScroll: true });
    }
  }

  // SmartCaptcha opens its challenge in an iframe outside the form dialog.
  return (
    <Dialog.Root modal={false} open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onClose(); }}>
      <Dialog.Portal>
        <div aria-hidden="true" data-state={open ? "open" : "closed"} className={`${styles.overlay} ${styles.applicationOverlay}`} />
        <Dialog.Content
          data-course-application-dialog
          aria-modal={challengeVisible ? undefined : true}
          onFocusOutside={(event) => {
            event.preventDefault();
            if (!challengeVisible) dialog.current?.focus({ preventScroll: true });
          }}
          onInteractOutside={(event) => { if (challengeVisible) event.preventDefault(); }}
          onEscapeKeyDown={(event) => { if (challengeVisible) event.preventDefault(); }}
          ref={dialog}
          className={styles.modal}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            dialog.current?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger?.focus({ preventScroll: true });
          }}
        >
          <Dialog.Close className={styles.close} aria-label="Закрыть окно">×</Dialog.Close>
          <Dialog.Title>{title}</Dialog.Title>
          <Dialog.Description className={styles.applicationModalDescription}>{description}</Dialog.Description>
          <LeadForm key={title} context={title} course={course} formId={formId} presentation="modal" entry={leadEntryForTrigger(trigger)} onChallengeVisibilityChange={handleChallengeVisibility} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
