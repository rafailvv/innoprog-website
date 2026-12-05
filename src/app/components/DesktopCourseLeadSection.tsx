import type { ReactNode } from "react";
import { CaptchaNotice } from "./CaptchaNotice";
import { InlineLeadForm } from "./InlineLeadForm";
import styles from "./DesktopCourseLeadSection.module.css";

export function DesktopCourseLeadSection({ intro, highlights, submitId }: { intro: ReactNode; highlights: ReactNode; submitId?: string }) {
  return (
    <div className={`site-course-render-section ${styles.section}`} id="course-section-application" data-site-band="navy" data-name="заявка">
      <div className={styles.intro}>{intro}</div>
      <div className={styles.highlights}>{highlights}</div>
      <InlineLeadForm course separateCaptchaNotice submitId={submitId} />
      <CaptchaNotice />
    </div>
  );
}
