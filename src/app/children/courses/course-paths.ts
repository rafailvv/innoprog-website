export const childrenPythonStartPath = "/children/courses/python-start";

export const childrenExamSlugs = {
  oge: "oge-informatics",
  ege: "ege-informatics",
} as const;

export const childrenCoursePaths = {
  python: "/children/courses/python",
  web: "/children/courses/web-development",
  exam: "/children/courses/informatics-exams",
  oge: `/children/courses/${childrenExamSlugs.oge}`,
  ege: `/children/courses/${childrenExamSlugs.ege}`,
  olympiad: "/children/courses/olympiad-programming",
  ai: "/children/courses/neural-networks",
  games: "/children/courses/game-development",
} as const;

export const childrenCourseTitles = {
  ai: "Нейросети и искусственный интеллект",
  games: "Создание 3D игр",
} as const;

export const childrenCourseLinks = [
  { label: "Программирование на Python", href: childrenCoursePaths.python },
  { label: "Создание сайтов с нуля", href: childrenCoursePaths.web },
  { label: "Информатика ОГЭ/ЕГЭ", href: childrenCoursePaths.exam },
  { label: "Олимпиадное программирование", href: childrenCoursePaths.olympiad },
  { label: childrenCourseTitles.ai, href: childrenCoursePaths.ai },
  { label: childrenCourseTitles.games, href: childrenCoursePaths.games },
] as const;

export const childrenCourseNavigation = childrenCourseLinks.flatMap<{ label: string; href: string }>((course) =>
  course.href === childrenCoursePaths.exam
    ? [
      { label: "Информатика ОГЭ", href: childrenCoursePaths.oge },
      { label: "Информатика ЕГЭ", href: childrenCoursePaths.ege },
    ]
    : [course],
);
