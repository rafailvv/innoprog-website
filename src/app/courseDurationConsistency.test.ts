import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { dataAnalystCourseProgramModules, javaCourseProgramModules, pythonCourseProgramModules } from "../imports/courseProgramData";
import { EDUCATION_PROGRAMS } from "./sveden/data";

const approvedPythonModules = [
  ["Введение в обучение и профессию", 12],
  ["Python Начальный", 80],
  ["Python Продвинутый", 80],
  ["ООП в Python", 40],
  ["Git", 24],
  ["Linux", 48],
  ["Алгоритмы и структуры данных", 48],
  ["Основы SQL", 32],
  ["PostgreSQL", 56],
  ["Основы HTML, CSS и JavaScript", 32],
  ["HTTP, REST API и асинхронный Python", 48],
  ["Django", 72],
  ["Redis, Celery и очереди сообщений", 40],
  ["Создание Telegram-бота", 32],
  ["FastAPI", 80],
  ["Тестирование", 64],
  ["Docker", 64],
  ["CI/CD", 40],
  ["Проектная практика и консультации", 36],
  ["Итоговая аттестация", 32],
] as const;

const approvedDataAnalystBlocks = [
  ["Введение в профессию и организация обучения", 12],
  ["Excel, Google Таблицы и Power Query для аналитика данных", 40],
  ["Python Начальный", 80],
  ["Python Продвинутый", 56],
  ["Git", 24],
  ["Основы SQL", 24],
  ["PostgreSQL", 48],
  ["SQL для аналитика: сложные запросы и оконные функции", 48],
  ["Data Analysis", 80],
  ["Источники, API и качество данных", 40],
  ["Прикладная статистика для аналитика", 48],
  ["BI и дашборды в Power BI", 72],
  ["Бизнес- и продуктовая аналитика", 48],
  ["A/B-тестирование и экспериментальная аналитика", 32],
  ["Аналитические витрины и Data Engineering для аналитика", 32],
  ["Проектная практика", 60],
  ["Карьерная подготовка", 24],
  ["Итоговая аттестация", 32],
] as const;

const courseComponents = [
  ["Cpp", 960],
  ["DataAnalyst", 800],
  ["DataScience", 960],
  ["Frontend", 800],
  ["Java", 960],
  ["MlEngineer", 960],
  ["MobileDeveloper", 800],
  ["Python", 960],
  ["UnrealEngine", 800],
] as const;

describe("public course duration facts", () => {
  it.each(courseComponents)("publishes approved facts for %s on desktop and mobile", (course, hours) => {
    for (const viewport of ["Desktop", "Mobile"] as const) {
      const componentName = `${course}Course${viewport}`;
      const source = readFileSync(
        resolve(process.cwd(), "src", "imports", componentName, `${componentName}.tsx`),
        "utf8",
      );

      expect(source).toContain(`>${hours}</p>`);
      expect(source).not.toContain(">560</p>");
      expect(source).not.toContain(">28</p>");
    }
  });

  it.each([
    ["python-course", 10, () => import("./python-course/page")],
    ["data-science-course", 12, () => import("./data-science-course/page")],
    ["frontend-developer-course", 9, () => import("./frontend-developer-course/page")],
    ["data-analyst-course", 8, () => import("./data-analyst-course/page")],
    ["cpp-developer-course", 9, () => import("./cpp-developer-course/page")],
    ["mobile-developer-course", 10, () => import("./mobile-developer-course/page")],
    ["unreal-engine-course", 10, () => import("./unreal-engine-course/page")],
    ["java-developer-course", 10, () => import("./java-developer-course/page")],
    ["ml-engineer-course", 11, () => import("./ml-engineer-course/page")],
  ] as const)("publishes the minimum duration in metadata for %s", async (_route, months, load) => {
    const { metadata } = await load();
    expect(metadata.description).toContain(`от ${months} месяцев`);
  });

  it("publishes all 20 approved Python program blocks in order with 960 total hours", () => {
    const publishedModules = pythonCourseProgramModules.map(({ title, tags }) => {
      const hours = Number.parseInt(tags[0], 10);
      expect(Number.isNaN(hours), title).toBe(false);
      return [title, hours] as const;
    });

    expect(publishedModules).toEqual(approvedPythonModules);
    expect(publishedModules.reduce((total, [, hours]) => total + hours, 0)).toBe(960);
  });

  it("describes the Java backend modules consistently with their approved titles", () => {
    const springModule = javaCourseProgramModules.find(({ title }) => title.startsWith("Spring Framework"));
    const testingModule = javaCourseProgramModules.find(({ title }) => title.startsWith("Тестирование"));

    expect(springModule?.description).toContain("Spring Framework");
    expect(springModule?.topics.join(" ")).toContain("REST-контроллеры");
    expect(testingModule?.topics.join(" ")).toContain("JUnit");
    expect(JSON.stringify([springModule, testingModule])).not.toContain("JavaFX");
  });

  it("publishes all 18 approved Data analyst blocks in order with 800 total hours", () => {
    const publishedBlocks = dataAnalystCourseProgramModules.map(({ title, tags }) => {
      const hours = Number.parseInt(tags[0], 10);
      expect(Number.isNaN(hours), title).toBe(false);
      return [title, hours] as const;
    });

    expect(publishedBlocks).toEqual(approvedDataAnalystBlocks);
    expect(publishedBlocks.slice(1, 15).reduce((total, [, hours]) => total + hours, 0)).toBe(672);
    expect(publishedBlocks.reduce((total, [, hours]) => total + hours, 0)).toBe(800);
  });

  it("keeps the 960-hour DPO program separate from the 800-hour general Python program", () => {
    const professional = EDUCATION_PROGRAMS.find(
      ({ kind, name }) => kind === "ДПО" && name === "Python-разработчик",
    );
    const general = EDUCATION_PROGRAMS.find(
      ({ fileName }) => fileName === "Python-разработчик программа обучения для детей от 12 лет и взрослых.pdf",
    );

    expect(professional).toMatchObject({
      volume: "960 академических часов",
      term: "12 месяцев (48 учебных недель), нагрузка 20 академических часов в неделю",
      subjects: approvedPythonModules.map(([title]) => title),
    });
    expect(general).toMatchObject({
      kind: "ДО",
      volume: "800 академических часов",
      term: "10 месяцев (40 учебных недель), рекомендуемая нагрузка 20 академических часов в неделю",
      subjects: [
        "Введение в Python-разработку и организация обучения", "Python начальный", "Python продвинутый", "ООП в Python", "Git", "Основы SQL",
        "Алгоритмы и структуры данных", "Основы HTML/CSS/JavaScript", "Linux", "PostgreSQL", "Создание Telegram-бота", "Django",
      ],
    });
  });
});
