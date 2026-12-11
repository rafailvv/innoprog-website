const ctaSelectors = {
  cta_hero_enrollment: "button[data-application-open]:not([data-application-tariff])",
  cta_free_start: "[data-free-course-start]",
  cta_free_article: "[data-free-article]",
  cta_header_trial: "header [data-application-open][data-site-trial], .site-main-header__cta[data-site-trial], .site-mobile-menu__cta[data-site-trial]",
  cta_hero_trial: "[data-application-open][data-site-trial], [data-child-course-trial]",
  cta_hero_consultation: "[data-course-consultation-link]",
  cta_trial_section: "[data-course-trial-section]",
  cta_employer_application: "[data-course-employer-application]",
  cta_trial_faq: "[data-course-faq-trial]",
  cta_trial_footer: "[data-site-footer] [data-site-trial]",
  cta_inline_submit: "form[data-course-lead-form] button[type=submit], [data-child-course-form] button[type=submit]",
  cta_header_course_selection: "header a[href='#application']",
  cta_menu_course_selection: "[data-child-course-menu-application]",
  cta_courses_free: "[data-course-free-catalog]",
  cta_tariff_free_course: "[data-tariff-free-course]",
  cta_view_tariffs: "[data-course-tariffs-link]:not([data-monthly-tariffs-link])",
  cta_view_monthly_tariffs: "[data-monthly-tariffs-link]",
  cta_course_program: "a[href='#program'], a[href='#course-section-program']",
  cta_tariff_enrollment: "[data-application-tariff]",
  cta_modal_submit: "[data-course-application-dialog] button[type=submit], .site-lead-modal__form button[type=submit]",
} as const;

export type CourseApplicationClick = keyof typeof ctaSelectors;

export function courseApplicationClick(target: Element): CourseApplicationClick | undefined {
  const matching = Object.entries(ctaSelectors).find(([, selector]) => target.closest(selector));
  return matching?.[0] as CourseApplicationClick | undefined;
}
