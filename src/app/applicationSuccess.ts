export type ApplicationSuccessType = "trial" | "consultation" | "enrollment" | "course-enrollment" | "story-enrollment" | "pricing" | "course-selection";

export function applicationSuccessHref(type: ApplicationSuccessType) {
  return `/application/success?type=${type}`;
}

export function applicationOffer(type: ApplicationSuccessType) {
  return type === "course-enrollment" || type === "story-enrollment"
    ? { promo_code: "БУСТ", discount_percent: 10 }
    : { promo_code: "СТАРТ", discount_percent: 5 };
}
