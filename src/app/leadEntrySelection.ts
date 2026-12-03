import { courseApplicationClick, type CourseApplicationClick } from "./courseApplicationClicks";
import type { CourseLeadEntry } from "./courseLeadEntries";

const entryByClick: Partial<Record<CourseApplicationClick, CourseLeadEntry>> = {
  cta_hero_enrollment: "hero-enrollment",
  cta_header_trial: "header-trial",
  cta_hero_trial: "hero-trial",
  cta_hero_consultation: "hero-consultation",
  cta_trial_section: "trial-section",
  cta_trial_faq: "faq-trial",
  cta_trial_footer: "footer-trial",
  cta_header_course_selection: "header-selection",
  cta_menu_course_selection: "menu-selection",
};

export function leadEntryForTrigger(trigger?: Element | null): CourseLeadEntry | undefined {
  if (!trigger) return;
  const tariff = trigger.closest<HTMLElement>("[data-tariff-plan]")?.dataset.tariffPlan;
  if (tariff === "junior" || tariff === "middle") return `tariff-${tariff}`;
  const goal = courseApplicationClick(trigger);
  return goal ? entryByClick[goal] : undefined;
}

type InlineLeadEntry = "hero-consultation" | "header-selection" | "menu-selection";
let inlineLead: { pathname: string; entry: InlineLeadEntry } | undefined;

export function rememberInlineLeadEntry(target: Element, pathname: string) {
  const entry = leadEntryForTrigger(target);
  if (entry === "hero-consultation" || entry === "header-selection" || entry === "menu-selection") {
    inlineLead = { pathname, entry };
  }
}

export function inlineLeadEntry(pathname: string) {
  return inlineLead?.pathname === pathname ? inlineLead.entry : undefined;
}

export function clearInlineLeadEntry() {
  inlineLead = undefined;
}
