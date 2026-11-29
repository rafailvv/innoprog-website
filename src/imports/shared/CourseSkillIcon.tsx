import {
  Activity,
  ArrowLeftRight,
  Binary,
  Blocks,
  BookOpenCheck,
  Box,
  BrainCircuit,
  Bug,
  Camera,
  ChartColumnIncreasing,
  ChartPie,
  ChartScatter,
  ChartSpline,
  CircuitBoard,
  ClipboardCheck,
  Columns3,
  Database,
  FileDigit,
  Filter,
  FlaskConical,
  FunctionSquare,
  Gamepad2,
  Gauge,
  Grid2X2,
  HardDrive,
  Image,
  Keyboard,
  KeyRound,
  Layers3,
  LibraryBig,
  Lightbulb,
  ListChecks,
  ListEnd,
  ListTree,
  LocateFixed,
  MessageSquareText,
  MountainSnow,
  Network,
  Package,
  PackageCheck,
  PanelsTopLeft,
  PanelTop,
  PersonStanding,
  Plug,
  Radio,
  Repeat2,
  Route,
  ScanLine,
  Settings2,
  ShieldCheck,
  Sparkles,
  SquareCode,
  Table2,
  Terminal,
  TrendingUp,
  Users,
  Webhook,
  Workflow,
  type LucideIcon,
} from "lucide-react";

const skillIcons = {
  "A/B-тесты": { icon: FlaskConical, color: "#a11c73" },
  Actors: { icon: PersonStanding, color: "#1d4ed8" },
  aiogram: { icon: Webhook, color: "#075985" },
  Android: "android",
  "Async Dart": { icon: Repeat2, color: "#236384" },
  asyncio: { icon: Repeat2, color: "#126b74" },
  Bash: "bash",
  Blueprints: { icon: CircuitBoard, color: "#0369a1" },
  "C++": "cplusplus",
  Celery: { icon: ListEnd, color: "#467516" },
  "CI/CD": { icon: Workflow, color: "#3152a1" },
  CMake: "cmake",
  CSS: "css3",
  "CSS Grid": { icon: Grid2X2, color: "#2454a3" },
  Dart: "dart",
  DAX: { icon: FunctionSquare, color: "#694c09" },
  Django: "django",
  Docker: "docker",
  EDA: { icon: ChartScatter, color: "#0c7280" },
  Excel: "excel",
  FastAPI: "fastapi",
  Flexbox: { icon: Columns3, color: "#1d6d72" },
  Flutter: "flutter",
  "Flutter DevTools": { icon: Settings2, color: "#2f5386" },
  Git: "git",
  Gradle: "gradle",
  Hibernate: "hibernate",
  Hive: { icon: Box, color: "#9b5a15" },
  HTML: "html5",
  iOS: "apple",
  "itch.io": "itchio",
  Java: "java",
  JavaScript: "javascript",
  JDBC: { icon: Plug, color: "#136652" },
  JSON: "json",
  JUnit: "junit",
  Jupyter: "jupyter",
  Lighthouse: { icon: Gauge, color: "#b45309" },
  "Line Trace": { icon: ScanLine, color: "#34642b" },
  Linux: { icon: Terminal, color: "#263545" },
  Maven: { icon: Package, color: "#a54420" },
  MLflow: "mlflow",
  MLOps: { icon: Repeat2, color: "#135d84" },
  Mockito: { icon: ClipboardCheck, color: "#206749" },
  "Model Card": { icon: BookOpenCheck, color: "#3152a1" },
  Nginx: "nginx",
  NLP: { icon: MessageSquareText, color: "#933976" },
  "Node.js": "nodejs",
  NumPy: "numpy",
  "Offline-first": { icon: Radio, color: "#286552" },
  pandas: "pandas",
  Playwright: "playwright",
  PostgreSQL: "postgresql",
  "Power BI": { icon: ChartColumnIncreasing, color: "#996400" },
  "Power Query": { icon: Table2, color: "#1d693b" },
  Pydantic: { icon: ShieldCheck, color: "#a11c73" },
  pytest: "pytest",
  Python: "python",
  RAII: { icon: KeyRound, color: "#a45311" },
  React: "react",
  Redis: { icon: Layers3, color: "#b72024" },
  "REST API": { icon: Network, color: "#176784" },
  "scikit-learn": "scikitlearn",
  SHAP: { icon: TrendingUp, color: "#994133" },
  "Spring Boot": "spring",
  "Spring Data JPA": { icon: HardDrive, color: "#477224" },
  SQL: { icon: Database, color: "#425f8d" },
  "State Tree": { icon: ListTree, color: "#0f766e" },
  STL: { icon: Blocks, color: "#17705b" },
  Storybook: "storybook",
  "Stream API": { icon: Filter, color: "#a14d17" },
  "Tailwind CSS": "tailwindcss",
  "Testing Library": { icon: ListChecks, color: "#a83324" },
  TypeScript: "typescript",
  "UI-kit": { icon: PanelsTopLeft, color: "#355993" },
  UMG: { icon: PanelTop, color: "#a21e56" },
  "Unreal Engine 5": "unrealengine",
  Vite: "vite",
  Алгоритмы: { icon: Binary, color: "#465c8f" },
  Библиотеки: { icon: LibraryBig, color: "#506629" },
  "Витрины данных": { icon: Layers3, color: "#384c84" },
  Воронки: { icon: Filter, color: "#256d5a" },
  "Генеративный ИИ": { icon: Sparkles, color: "#953562" },
  Геолокация: { icon: LocateFixed, color: "#326160" },
  "Дизайн уровней": { icon: MountainSnow, color: "#276749" },
  "Игровые механики": { icon: Gamepad2, color: "#8e3b1d" },
  Камера: { icon: Camera, color: "#285a83" },
  Когорты: { icon: Users, color: "#734d19" },
  Коллекции: { icon: Blocks, color: "#36664d" },
  Коллизии: { icon: ArrowLeftRight, color: "#ba4311" },
  "Компьютерное зрение": { icon: Image, color: "#246684" },
  "Кросс-валидация": { icon: ListChecks, color: "#3152a1" },
  "Локальное хранение": { icon: HardDrive, color: "#1e673d" },
  "Материалы и свет": { icon: Lightbulb, color: "#996400" },
  "Машинное обучение": { icon: BrainCircuit, color: "#933976" },
  "Миграции БД": { icon: ArrowLeftRight, color: "#206845" },
  "Модульные тесты": { icon: FlaskConical, color: "#96610c" },
  "Мониторинг моделей": { icon: Activity, color: "#196856" },
  Навигация: { icon: Route, color: "#9c4c26" },
  "Оконные функции": { icon: SquareCode, color: "#1d6390" },
  ООП: { icon: CircuitBoard, color: "#1b6474" },
  Отладка: { icon: Bug, color: "#985326" },
  Признаки: { icon: Settings2, color: "#8c4b18" },
  Профилирование: { icon: Gauge, color: "#4c52a1" },
  "Релизные сборки": { icon: PackageCheck, color: "#25705b" },
  Санитайзеры: { icon: ShieldCheck, color: "#244d9d" },
  "Сборка игры": { icon: PackageCheck, color: "#3b536c" },
  Состояние: { icon: Layers3, color: "#67531d" },
  Статистика: { icon: ChartSpline, color: "#3f6499" },
  "Тесты виджетов": { icon: ClipboardCheck, color: "#9c78ff" },
  Указатели: { icon: Route, color: "#356759" },
  Управление: { icon: Keyboard, color: "#456218" },
  "Шаблоны C++": { icon: FileDigit, color: "#285997" },
  Шейдеры: { icon: Image, color: "#9d3d50" },
  "Юнит-экономика": { icon: ChartPie, color: "#a24d24" },
} as const satisfies Record<string, string | { icon: LucideIcon; color: string }>;

type Skill = keyof typeof skillIcons;
type CourseSkillGroups = { core: Skill[]; wideMobile: Skill[]; desktop: Skill[] };

const courseSkills = {
  python: {
    core: ["Python", "Django", "FastAPI", "SQL", "PostgreSQL", "Git", "pytest", "REST API", "Docker", "Redis", "Celery", "asyncio"],
    wideMobile: ["CI/CD", "Linux", "ООП"],
    desktop: ["Bash", "aiogram", "Pydantic", "JSON", "Алгоритмы", "HTML", "CSS"],
  },
  dataScience: {
    core: ["Python", "SQL", "pandas", "Jupyter", "Кросс-валидация", "EDA", "Статистика", "NumPy", "Машинное обучение", "SHAP"],
    wideMobile: ["A/B-тесты", "FastAPI", "Docker"],
    desktop: ["PostgreSQL", "NLP", "Компьютерное зрение", "Генеративный ИИ", "MLOps"],
  },
  frontend: {
    core: ["HTML", "CSS", "JavaScript", "React", "TypeScript", "Git", "REST API", "Vite", "Flexbox", "CSS Grid", "Playwright"],
    wideMobile: ["Node.js", "Tailwind CSS", "UI-kit"],
    desktop: ["Testing Library", "Storybook", "Lighthouse", "Nginx", "CI/CD"],
  },
  dataAnalyst: {
    core: ["SQL", "Python", "pandas", "Excel", "Power BI", "DAX", "A/B-тесты", "Power Query", "PostgreSQL", "Статистика"],
    wideMobile: ["EDA", "NumPy"],
    desktop: ["Воронки", "Jupyter", "Оконные функции", "Когорты", "Юнит-экономика", "Витрины данных"],
  },
  cpp: {
    core: ["C++", "STL", "ООП", "RAII", "CMake", "Алгоритмы", "Git", "Linux", "Модульные тесты", "Отладка", "Санитайзеры"],
    wideMobile: ["SQL", "PostgreSQL"],
    desktop: ["Шаблоны C++", "Bash", "Указатели", "Библиотеки", "Миграции БД"],
  },
  mobile: {
    core: ["Dart", "Flutter", "Android", "iOS", "REST API", "Навигация", "Состояние", "Тесты виджетов", "Локальное хранение", "Git"],
    wideMobile: ["JSON", "Flutter DevTools", "SQL"],
    desktop: ["Релизные сборки", "Async Dart", "Геолокация", "Offline-first", "Hive"],
  },
  unreal: {
    core: ["Unreal Engine 5", "Blueprints", "UMG", "State Tree", "Камера", "Коллизии", "Дизайн уровней", "Actors", "itch.io", "Line Trace"],
    wideMobile: ["Материалы и свет"],
    desktop: ["Сборка игры", "Игровые механики", "Профилирование", "Управление", "Шейдеры"],
  },
  java: {
    core: ["Java", "Spring Boot", "SQL", "Git", "REST API", "JUnit", "PostgreSQL", "Hibernate", "Docker", "ООП", "Maven"],
    wideMobile: ["Gradle", "Spring Data JPA", "Mockito"],
    desktop: ["JDBC", "Stream API", "CI/CD", "Linux", "Алгоритмы", "Коллекции"],
  },
  mlEngineer: {
    core: ["Python", "SQL", "MLOps", "pandas", "scikit-learn", "FastAPI", "Docker", "MLflow", "Кросс-валидация", "Pydantic"],
    wideMobile: ["EDA", "Model Card", "PostgreSQL"],
    desktop: ["Мониторинг моделей", "Признаки", "NLP", "Генеративный ИИ", "Git", "Linux"],
  },
} satisfies Record<string, CourseSkillGroups>;

function CourseSkillIcon({ label }: { label: Skill }) {
  const entry = skillIcons[label];
  if (typeof entry === "string") {
    return (
      <span aria-hidden="true" className="site-course-skill-icon">
        <img alt="" decoding="async" loading="lazy" src={`/skill-icons/${entry}.svg`} />
      </span>
    );
  }

  const Icon = entry.icon;
  return (
    <span aria-hidden="true" className="site-course-skill-icon" style={{ color: entry.color }}>
      <Icon strokeWidth={1.8} />
    </span>
  );
}

export type CourseSkillsKey = keyof typeof courseSkills;

export function CourseSkillList({ course, variant }: { course: CourseSkillsKey; variant: "desktop" | "mobile" }) {
  const { core, wideMobile, desktop } = courseSkills[course];
  const isMobile = variant === "mobile";
  const labels = [...core, ...wideMobile, ...(isMobile ? [] : desktop)];

  return (
    <div className={`site-course-skill-list site-course-skill-list--${variant}`}>
      {labels.map((label, index) => (
        <div
          className={isMobile && index >= core.length ? "site-course-skill-chip site-course-skill-chip--wide-mobile" : "site-course-skill-chip"}
          key={label}
        >
          <CourseSkillIcon label={label} />
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
