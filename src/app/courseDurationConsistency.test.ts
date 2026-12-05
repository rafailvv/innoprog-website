import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { dataAnalystCourseProgramModules, javaCourseProgramModules, pythonCourseProgramModules } from "../imports/courseProgramData";
import { EDUCATION_PROGRAMS } from "./sveden/data";

const approvedPythonModules = [
  ["Введение в обучение и профессию", 10],
  ["Python Начальный", 67],
  ["Python Продвинутый", 66],
  ["ООП в Python", 34],
  ["Git", 20],
  ["Linux", 40],
  ["Алгоритмы и структуры данных", 40],
  ["Основы SQL", 26],
  ["PostgreSQL", 47],
  ["Основы HTML, CSS и JavaScript", 27],
  ["HTTP, REST API и асинхронный Python", 40],
  ["Django", 60],
  ["Redis, Celery и очереди сообщений", 33],
  ["Создание Telegram-бота", 27],
  ["FastAPI", 66],
  ["Тестирование", 54],
  ["Docker", 53],
  ["CI/CD", 33],
  ["Проектная практика и консультации", 30],
  ["Итоговая аттестация", 27],
] as const;

const approvedDataAnalystBlocks = [
  ["Введение в профессию и организация обучения", 10],
  ["Excel, Google Таблицы и Power Query для аналитика данных", 32],
  ["Python Начальный", 64],
  ["Python Продвинутый", 44],
  ["Git", 20],
  ["Основы SQL", 19],
  ["PostgreSQL", 38],
  ["SQL для аналитика: сложные запросы и оконные функции", 39],
  ["Data Analysis", 64],
  ["Источники, API и качество данных", 32],
  ["Прикладная статистика для аналитика", 38],
  ["Дашборды и отчёты для команды", 58],
  ["Бизнес- и продуктовая аналитика", 38],
  ["A/B-тестирование и экспериментальная аналитика", 26],
  ["Аналитические витрины и Data Engineering для аналитика", 25],
  ["Проектная практика", 48],
  ["Карьерная подготовка", 19],
  ["Итоговая аттестация", 26],
] as const;

const courseComponents = [
  ["Cpp", "cpp"],
  ["DataAnalyst", "dataAnalyst"],
  ["DataScience", "dataScience"],
  ["Frontend", "frontend"],
  ["Java", "java"],
  ["MlEngineer", "mlEngineer"],
  ["MobileDeveloper", "mobileDeveloper"],
  ["Python", "python"],
  ["UnrealEngine", "unrealEngine"],
] as const;

describe("public course duration facts", () => {
  it.each(courseComponents)("publishes approved facts for %s on desktop and mobile", (course, courseKey) => {
    for (const viewport of ["Desktop", "Mobile"] as const) {
      const componentName = `${course}Course${viewport}`;
      const source = readFileSync(
        resolve(process.cwd(), "src", "imports", componentName, `${componentName}.tsx`),
        "utf8",
      );

      expect(source).toContain(`>от</span>{" "}{professionalPrograms.${courseKey}.junior.hours}</p>`);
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

  it("publishes all 20 approved Python program blocks in order with 800 total hours", () => {
    const publishedModules = pythonCourseProgramModules.map(({ title, tags }) => {
      const hours = Number.parseInt(tags[0], 10);
      expect(Number.isNaN(hours), title).toBe(false);
      return [title, hours] as const;
    });

    expect(publishedModules).toEqual(approvedPythonModules);
    expect(publishedModules.reduce((total, [, hours]) => total + hours, 0)).toBe(800);
  });

  it("describes the Java backend modules consistently with their approved titles", () => {
    const springModule = javaCourseProgramModules.find(({ title }) => title.startsWith("Spring Framework"));
    const testingModule = javaCourseProgramModules.find(({ title }) => title.startsWith("Тестирование"));

    expect(springModule?.description).toContain("Spring Framework");
    expect(springModule?.topics.join(" ")).toContain("REST-контроллеры");
    expect(testingModule?.topics.join(" ")).toContain("JUnit");
    expect(JSON.stringify([springModule, testingModule])).not.toContain("JavaFX");
  });

  it("publishes all 18 approved Data analyst blocks in order with 640 total hours", () => {
    const publishedBlocks = dataAnalystCourseProgramModules.map(({ title, tags }) => {
      const hours = Number.parseInt(tags[0], 10);
      expect(Number.isNaN(hours), title).toBe(false);
      return [title, hours] as const;
    });

    expect(publishedBlocks).toEqual(approvedDataAnalystBlocks);
    expect(publishedBlocks.slice(1, 15).reduce((total, [, hours]) => total + hours, 0)).toBe(537);
    expect(publishedBlocks.reduce((total, [, hours]) => total + hours, 0)).toBe(640);
  });

  it("keeps the signed 800-hour professional and general Python programs separate", () => {
    const professional = EDUCATION_PROGRAMS.find(
      ({ kind, name }) => kind === "ДПО" && name === "Python-разработчик Junior",
    );
    const general = EDUCATION_PROGRAMS.find(
      ({ fileName }) => fileName === "Python-разработчик программа обучения для детей от 12 лет и взрослых.pdf",
    );

    expect(professional).toMatchObject({
      volume: "800 академических часов",
      term: "10 месяцев (40 учебных недель), рекомендуемая нагрузка 20 академических часов в неделю",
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
