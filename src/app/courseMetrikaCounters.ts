import type { CourseDirection } from "./courseApplications";

// Public IDs from the INNOPROG account in Yandex Metrika.
export const courseMetrikaCounters: Readonly<Record<CourseDirection, number>> = {
  "python-start": 115030278,
  "sql-start": 115030281,
  "analytics-start": 115030280,
  "data-science-start": 115030279,
  python: 97763313,
  cpp: 114864136,
  "data-science": 100414749,
  "data-analyst": 114864143,
  frontend: 114864330,
  java: 114864337,
  "ml-engineer": 114864339,
  "mobile-development": 114864341,
  "unreal-engine": 114864342,
  "children-python": 114864343,
  "children-web-development": 114864344,
  "oge-informatics": 114864350,
  "ege-informatics": 114864352,
  "olympiad-programming": 114864354,
  "neural-networks": 114864357,
  "game-development": 114864359,
};
