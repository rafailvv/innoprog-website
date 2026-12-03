export const HOME_DOUBTS_ANCHOR = "home-application-doubts";

export const standardCourseLeadEntries = {
  "hero-trial": "Бесплатное занятие на первом экране",
  "footer-trial": "Бесплатный урок в подвале",
} as const;

export const adultCourseLeadEntries = {
  ...standardCourseLeadEntries,
  "header-trial": "Бесплатное занятие в шапке",
  "menu-trial": "Бесплатное занятие в мобильном меню",
  "hero-enrollment": "Открыт набор на обучение",
  "hero-consultation": "Получить консультацию на первом экране",
  "inline-consultation": "Форма консультации без перехода с кнопки",
  "trial-section": "Записаться в блоке бесплатного занятия",
  "faq-trial": "Бесплатное занятие в частых вопросах",
  "employer-pricing": "Заявка на оплату работодателем на странице курса",
  "tariff-junior": "Узнать подробнее о тарифе Junior",
  "tariff-middle": "Узнать подробнее о тарифе Middle",
  "tariff-employer": "Заявка на оплату работодателем на странице тарифов",
} as const;

export const childCourseLeadEntries = {
  ...standardCourseLeadEntries,
  "header-selection": "Подобрать курс в шапке",
  "menu-selection": "Подобрать направление в мобильном меню",
  "inline-trial": "Форма внизу страницы без перехода с кнопки",
} as const;

export type CourseLeadEntry = keyof typeof adultCourseLeadEntries | keyof typeof childCourseLeadEntries;
export type LeadEntry = CourseLeadEntry | "doubts";

const standaloneTrialEntries = new Set<string>(["header-trial", "hero-trial", "trial-section", "faq-trial", "footer-trial"]);

export function isStandaloneTrialEntry(value: string | null): value is CourseLeadEntry {
  return value !== null && standaloneTrialEntries.has(value);
}
