import { adultCourseOverviewContent, type AdultCourseOverviewKey } from "./adultCourseOverviewContent";

export type CourseTariffKey = AdultCourseOverviewKey;
export type CoursePlanKey = "junior" | "middle";
export type CoursePaymentMode = "installments" | "monthly";

export const INSTALLMENT_MONTHS = 36;
export const LESSONS_PER_MONTH = 4;
export const COURSE_INTERNSHIP_LABEL = "Возможность стажировки во время обучения";
export const COURSE_PRICING_FORM_ID = "course-pricing-application";

export const coursePlans = {
  junior: { name: "Junior", label: "Базовый", monthly: 11990, discount: 36 },
  middle: { name: "Middle", label: "Расширенный", monthly: 13590, discount: 41 },
} as const;

export const coursePayers = {
  self: "За свой счёт",
  company: "Через работодателя, свою компанию или ИП",
} as const;

type CoursePlanPrice = { months: number; installment: number; upfront: number };
type CoursePrice = {
  path: string;
  junior: CoursePlanPrice;
  middle: CoursePlanPrice;
  extensions: readonly string[];
};

export const adultCoursePrices = {
  python: {
    path: "/python-course",
    junior: { months: 10, installment: 4569, upfront: 98690 },
    middle: { months: 14, installment: 6615, upfront: 142890 },
    extensions: [
      "Распределённые сервисы на Python: gRPC и Kafka",
      "Kubernetes и наблюдаемость backend-сервисов",
      "Нагрузочное тестирование и оптимизация PostgreSQL",
      "Надёжность API: таймауты и повторные запросы",
    ],
  },
  dataScience: {
    path: "/data-science-course",
    junior: { months: 12, installment: 5483, upfront: 118428 },
    middle: { months: 16, installment: 7560, upfront: 163303 },
    extensions: [
      "Временные ряды и прогнозирование",
      "Рекомендательные системы",
      "Оценка неопределённости и интерпретация моделей",
      "Планирование и отслеживание ML-экспериментов",
    ],
  },
  frontend: {
    path: "/frontend-developer-course",
    junior: { months: 9, installment: 4112, upfront: 88821 },
    middle: { months: 13, installment: 6143, upfront: 132684 },
    extensions: [
      "Next.js и серверный рендеринг",
      "Тестирование интерфейсов с Playwright",
      "Монорепозитории и микрофронтенды",
      "Визуальное тестирование компонентов в Storybook",
    ],
  },
  dataAnalyst: {
    path: "/data-analyst-course",
    junior: { months: 8, installment: 3655, upfront: 78952 },
    middle: { months: 12, installment: 5670, upfront: 122477 },
    extensions: [
      "Квазиэксперименты и оценка причинного эффекта",
      "dbt и автоматизация аналитических витрин",
      "Когортный анализ и прогнозирование LTV",
      "Продвинутый DAX и табличные модели Power BI",
    ],
  },
  cpp: {
    path: "/cpp-developer-course",
    junior: { months: 9, installment: 4112, upfront: 88821 },
    middle: { months: 13, installment: 6143, upfront: 132684 },
    extensions: [
      "Многопоточность и конкурентное программирование",
      "Профилирование и оптимизация C++",
      "Сетевые приложения на Boost.Asio",
      "Асинхронный код на корутинах C++20",
    ],
  },
  mobileDeveloper: {
    path: "/mobile-developer-course",
    junior: { months: 10, installment: 4569, upfront: 98690 },
    middle: { months: 14, installment: 6615, upfront: 142890 },
    extensions: [
      "Виджеты для домашнего экрана iOS и Android",
      "Адаптация Flutter-приложений для планшетов",
      "Нативные плагины Flutter на Swift и Kotlin",
      "Синхронизация данных и разрешение конфликтов",
    ],
  },
  unrealEngine: {
    path: "/unreal-engine-course",
    junior: { months: 10, installment: 4569, upfront: 98690 },
    middle: { months: 14, installment: 6615, upfront: 142890 },
    extensions: [
      "Gameplay Ability System и баланс игровых способностей",
      "Сетевая игра и репликация в Unreal Engine",
      "Процедурная генерация уровней с PCG",
      "Сохранение и восстановление прогресса игрока",
    ],
  },
  java: {
    path: "/java-developer-course",
    junior: { months: 10, installment: 4569, upfront: 98690 },
    middle: { months: 14, installment: 6615, upfront: 142890 },
    extensions: [
      "Микросервисы на Spring Cloud и Kafka",
      "Интеграционное тестирование с Testcontainers",
      "Наблюдаемость сервисов с OpenTelemetry",
      "Виртуальные потоки и нагрузочное тестирование",
    ],
  },
  mlEngineer: {
    path: "/ml-engineer-course",
    junior: { months: 11, installment: 5026, upfront: 108559 },
    middle: { months: 15, installment: 7088, upfront: 153096 },
    extensions: [
      "Оптимизация инференса и пакетная обработка моделей",
      "LLM-приложения с RAG и оценкой качества",
      "Реестры признаков и контроль качества датасетов",
      "Потоковый ML и мониторинг качества по сегментам",
    ],
  },
} as const satisfies Record<CourseTariffKey, CoursePrice>;

export const courseTariffKeys = Object.keys(adultCoursePrices) as CourseTariffKey[];
export const coursePlanKeys = Object.keys(coursePlans) as CoursePlanKey[];

export function lowestInstallmentCourse(plan: CoursePlanKey) {
  return courseTariffKeys.reduce((lowest, course) =>
    adultCoursePrices[course][plan].installment < adultCoursePrices[lowest][plan].installment ? course : lowest);
}

export function courseTariffName(course: CourseTariffKey) {
  return adultCourseOverviewContent[course].name;
}

export function courseTariffHref(course: CourseTariffKey) {
  return `/tariffs${adultCoursePrices[course].path}`;
}

export function courseTariffFromSlug(slug: string) {
  return courseTariffKeys.find((course) => adultCoursePrices[course].path === `/${slug}`);
}

export function coursePlanPrice(course: CourseTariffKey, plan: CoursePlanKey) {
  const values = adultCoursePrices[course][plan];
  const { monthly, discount } = coursePlans[plan];
  const regularPrice = (amount: number) => Math.round(amount * 100 / (100 - discount));

  return {
    ...values,
    monthly,
    regularMonthly: regularPrice(monthly),
    regularInstallment: regularPrice(values.installment),
    monthlyTotal: monthly * values.months,
    discount,
  };
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const FIRST_PROMO_START = Date.parse("2026-12-03T00:00:00+03:00");
const promoDate = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  timeZone: "Europe/Moscow",
});

export function coursePromoThrough(now: number) {
  const period = Math.max(0, Math.floor((now - FIRST_PROMO_START) / WEEK_MS));
  const nextStart = FIRST_PROMO_START + (period + 1) * WEEK_MS;
  return promoDate.format(nextStart - 1);
}

export function coursePromoLabel(discount: number, through: string) {
  return `до −${discount}%${through ? ` по ${through}` : ""}`;
}

const rubles = new Intl.NumberFormat("ru-RU");

export function formatRubles(amount: number) {
  return `${rubles.format(amount)} ₽`;
}

const TAX_ANNUAL_LIMIT = 150_000;
const TAX_RATE = 13;

function taxRefund(paid: number) {
  return Math.round(Math.min(paid, TAX_ANNUAL_LIMIT) * TAX_RATE / 100);
}

function highestCoursePrice(course: CourseTariffKey) {
  return Math.max(...coursePlanKeys.map((plan) => adultCoursePrices[course][plan].upfront));
}

export function highestUpfrontCourse() {
  return courseTariffKeys.reduce((highest, course) =>
    highestCoursePrice(course) > highestCoursePrice(highest) ? course : highest);
}

export function courseTaxExample(course: CourseTariffKey, plan: CoursePlanKey) {
  const paid = adultCoursePrices[course][plan].upfront;
  return { annualLimit: TAX_ANNUAL_LIMIT, rate: TAX_RATE, paid, refund: taxRefund(paid) };
}

export function courseTaxBenefitAmount(course = highestUpfrontCourse()) {
  return `${rubles.format(taxRefund(highestCoursePrice(course)))}\u00a0₽`;
}

export function courseTaxBenefitLabel(course?: CourseTariffKey) {
  return `Поможем оформить налоговый вычет до ${courseTaxBenefitAmount(course)}`;
}

export function minimumCourseDuration(course: CourseTariffKey) {
  return `от ${trainingDuration(adultCoursePrices[course].junior.months)}`;
}

export function trainingDuration(months: number) {
  return `${months} месяцев`;
}

export function coursePricingApplicationNote(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const { course, payer } = value as Record<string, unknown>;
  if (course !== undefined && (typeof course !== "string" || !Object.hasOwn(adultCoursePrices, course))) return null;
  if (typeof payer !== "string" || !Object.hasOwn(coursePayers, payer)) return null;

  return [
    "Заявка на обучение",
    course === undefined ? "Направление не выбрано" : `Направление: ${courseTariffName(course as CourseTariffKey)}`,
    `Плательщик: ${coursePayers[payer as keyof typeof coursePayers]}`,
  ].join("\n");
}
