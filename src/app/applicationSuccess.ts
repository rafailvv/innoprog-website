import { courseDirectionForPath, courseThanksPath } from "./courseApplications";
import type { LeadEntry } from "./courseLeadEntries";

export type ApplicationSuccessType = "trial" | "consultation" | "enrollment" | "course-enrollment" | "story-enrollment" | "pricing" | "employer-pricing" | "course-selection";

export function applicationSuccessHref(type: ApplicationSuccessType, coursePath?: string, entry?: LeadEntry) {
  const direction = coursePath && courseDirectionForPath(coursePath);
  const path = direction
    ? courseThanksPath(direction, entry === "doubts" ? undefined : entry)
    : coursePath === "/" && entry === "doubts" ? "/thanks/home/doubts" : "/application/success";
  return `${path}?type=${type}`;
}

export function applicationOffer(type: ApplicationSuccessType) {
  return type === "course-enrollment" || type === "story-enrollment"
    ? { promo_code: "БУСТ", discount_percent: 10 }
    : { promo_code: "СТАРТ", discount_percent: 5 };
}
