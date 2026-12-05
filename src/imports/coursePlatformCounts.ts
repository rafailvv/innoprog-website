const russianNumbers = new Intl.NumberFormat("ru-RU");
const russianPlurals = new Intl.PluralRules("ru-RU");
const lessonUnits: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: "урок",
  few: "урока",
};

function platformCounts(lessons: number, tasks: number) {
  const lessonUnit = lessonUnits[russianPlurals.select(lessons)] ?? "уроков";
  const taskMinimum = Math.floor(tasks / 100) * 100;
  return {
    lessons,
    lessonUnit,
    taskMinimum: `${russianNumbers.format(taskMinimum)}+`,
  };
}

// Unique lesson and task IDs in the published platform catalog.
export const coursePlatformCounts = {
  python: platformCounts(671, 3602),
  frontend: platformCounts(100, 598),
  dataScience: platformCounts(405, 2438),
  cpp: platformCounts(356, 2154),
  mobile: platformCounts(140, 667),
  dataAnalyst: platformCounts(329, 1980),
  java: platformCounts(335, 2380),
  mlEngineer: platformCounts(505, 2954),
};
