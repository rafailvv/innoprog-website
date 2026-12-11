import { courseDirectionForPath, courseThanksPath } from "./courseApplications";
import type { LeadEntry } from "./courseLeadEntries";

export type ApplicationSuccessType = "trial" | "consultation" | "enrollment" | "course-enrollment" | "story-enrollment" | "pricing" | "employer-pricing" | "course-selection";

export function applicationSuccessHref(type: ApplicationSuccessType, coursePath?: string, entry?: LeadEntry) {
  const direction = coursePath && courseDirectionForPath(coursePath);
  if (direction) {
    const path = courseThanksPath(direction);
    return type === "trial" ? path : `${path}?type=${type}`;
  }
  if (coursePath === "/" && entry === "doubts") return `/thanks/home/doubts?type=${type}`;
  if (coursePath && /^\/children(?:\/|$)/.test(coursePath)) return `/thanks/children?type=${type}`;
  return `/application/success?type=${type}`;
}

export function applicationOffer(type: ApplicationSuccessType) {
  return type === "course-enrollment" || type === "story-enrollment"
    ? { promo_code: "БУСТ", discount_percent: 10 }
    : { promo_code: "СТАРТ", discount_percent: 5 };
}
