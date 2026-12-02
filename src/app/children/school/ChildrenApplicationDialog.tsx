"use client";

import { useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { LeadSheetControls, leadSheetClassName } from "../../components/LeadSheetControls";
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

  return (
    <Dialog.Root open={open} onOpenChange={(nextOpen) => { if (!nextOpen) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className={`${styles.overlay} ${styles.applicationOverlay}`} />
        <Dialog.Content
          ref={dialog}
          className={`${styles.modal} ${leadSheetClassName}`}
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
          <LeadSheetControls open={open} onClose={onClose} />
          <div className={styles.applicationModalBody}>
            <Dialog.Title>{title}</Dialog.Title>
            <Dialog.Description className={styles.applicationModalDescription}>{description}</Dialog.Description>
            <LeadForm key={title} context={title} course={course} formId={formId} presentation="modal" />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
