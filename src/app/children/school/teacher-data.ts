import alanPortrait from "../../../imports/shared/teachers/alan-aguzarov-cutout.webp";
import danilAfonchikovPortrait from "../../../imports/shared/teachers/danil-afonchikov-cutout.webp";
import dzhambulatPortrait from "../../../imports/shared/teachers/dzhambulat-tadzhidinov-cutout.webp";
import danilaPortrait from "../../../imports/shared/teachers/danila-drobyshev-cutout.webp";
import sergeyPortrait from "../../../imports/shared/teachers/sergey-popkovich-cutout.webp";
import pavelPortrait from "../../../imports/shared/teachers/pavel-myagchilov-cutout.webp";
import polinaPortrait from "../../../imports/shared/teachers/polina-karaeva-cutout.webp";
import ivanMurzinPortrait from "../../../imports/shared/teachers/ivan-murzin-cutout.webp";
import data from "./source-data.json";
const a = data.assets;
export type TeacherCardData = {
  name: string;
  image: string;
  bullets: string[];
  compactBullets?: [string, string, string];
  portraitSize?: "large" | "largeRaised" | "closerLower";
  metrics: [TeacherMetric, TeacherMetric];
};

type TeacherMetric = {
  value: string;
  label: string;
};

const pavelKrotov: TeacherCardData = {
  name: "Кротов Павел",
  image: a.pavel,
  bullets: [
    "Python-разработчик в «Купере», полуфиналист ICPC в 2024 и 2025 годах",
    "Готовит школьников к ОГЭ, ЕГЭ и олимпиадам по информатике",
    "Учит сравнивать алгоритмы и объяснять, как работает решение",
  ],
  metrics: [
    { value: "96", label: "баллов на ЕГЭ по информатике" },
    { value: "80+", label: "учеников подготовил к экзаменам и олимпиадам" },
  ],
};

const grigoryChepel: TeacherCardData = {
  name: "Чепель Григорий",
  image: a.grigory,
  portraitSize: "large",
  bullets: [
    "Python-разработчик, работает с CircuitPython и Raspberry Pi",
    "Показывает, как считывать данные с датчиков и управлять устройствами",
    "Готовит школьников к олимпиадам\nи ИТ-конференциям",
  ],
  metrics: [
    { value: "5", label: "лет в Python-разработке" },
    { value: "80+", label: "учеников выпустил" },
  ],
};

const existingTeachers: TeacherCardData[] = [
  {
    name: "Попкович Сергей",
    image: sergeyPortrait,
    bullets: [
      "Python-разработчик, работает с веб-сервисами и базами данных",
      "Помогает продумать идею и собрать рабочую версию программы",
      "Учит проверять свой код и находить причины ошибок в программе",
    ],
    metrics: [
      { value: "6", label: "лет в Python-разработке" },
      { value: "120+", label: "учеников выпустил" },
    ],
  },
  {
    name: "Мягчилов Павел",
    image: pavelPortrait,
    bullets: [
      "Python-разработчик, работает с алгоритмами и структурами данных",
      "Учит собирать программы из условий, циклов и функций",
      "Разбирает ход решения с учеником и учит проверять его на примерах",
    ],
    metrics: [
      { value: "4", label: "года в Python-разработке" },
      { value: "100+", label: "учеников выпустил" },
    ],
  },
  pavelKrotov,
  grigoryChepel,
  {
    name: "Венедиктов Рафаил",
    image: a.rafael,
    portraitSize: "largeRaised",
    bullets: [
      "Окончил Иннополис с отличием. Магистр НИУ ВШЭ, University of Passau (Германия)",
      "Экс-педагог дополнительного образования в Университете Иннополис",
      "Помогает выбрать направление в ИТ и подготовиться к поступлению",
    ],
    metrics: [
      { value: "6", label: "лет преподавания" },
      { value: "87%+", label: "учеников поступают в вузы мечты" },
    ],
  },
  {
    name: "Караева Полина",
    image: polinaPortrait,
    bullets: [
      "Педагог в Иркутском колледже экономики, сервиса и туризма",
      "Объясняет классы и объекты на примере простых программ на Python",
      "Учит делить программу на части, чтобы её было проще менять",
    ],
    metrics: [
      { value: "3", label: "года в Python-разработке" },
      { value: "60+", label: "учеников выпустила" },
    ],
  },
];

const gameTeachers: TeacherCardData[] = [
  {
    name: "Таджидинов Джамбулат",
    image: dzhambulatPortrait,
    bullets: [
      "Разрабатывает игры на Unreal Engine и настраивает поведение персонажей",
      "Учит создавать 3D-уровни и задавать правила игры в визуальном редакторе",
      "На занятиях ученики собирают свою 3D-игру для ПК и учатся её тестировать",
    ],
    metrics: [
      { value: "6", label: "лет в разработке игр" },
      { value: "90+", label: "учеников выпустил" },
    ],
  },
  {
    name: "Дробышев Данила",
    image: danilaPortrait,
    bullets: [
      "Разработчик на C++, работал над игровыми системами в Unreal Engine",
      "Показывает, как реализовать в игре начисление очков и запуск событий",
      "Учит проверять, работают ли правила игры, и исправлять ошибки в коде",
    ],
    metrics: [
      { value: "5", label: "лет в C++ разработке" },
      { value: "75+", label: "учеников выпустил" },
    ],
  },
];

const aiTeachers: TeacherCardData[] = [
  {
    name: "Афончиков Данил",
    image: danilAfonchikovPortrait,
    portraitSize: "closerLower",
    bullets: [
      "В Иннополисе разрабатывал модели ИИ для медицинских задач",
      "Работает с большими языковыми моделями (LLM) для анализа текста",
      "Учит создавать ИИ-помощников для работы с текстом и документами",
    ],
    compactBullets: [
      "Работал над ИИ для медицины в Иннополисе",
      "Работает с LLM для анализа документов",
      "Учит собирать ИИ-помощников для текстов",
    ],
    metrics: [
      { value: "5", label: "лет в Data Science" },
      { value: "70+", label: "учеников выпустил" },
    ],
  },
  {
    name: "Агузаров Алан",
    image: alanPortrait,
    bullets: [
      "Ex-Data Scientist в Сбере. Глубокое обучение и классический ML",
      "Показывает, как модели находят закономерности и делают прогнозы",
      "Учит обучать нейросети на Python и проверять точность моделей",
    ],
    compactBullets: [
      "Ex-Data Scientist в Сбере, работает с ML",
      "Показывает, как модели делают прогнозы",
      "Учит обучать глубокие нейросети на Python",
    ],
    metrics: [
      { value: "5", label: "лет в Data Science" },
      { value: "85+", label: "учеников выпустил" },
    ],
  },
];

const ivanMurzin: TeacherCardData = {
  name: "Мурзин Иван",
  image: ivanMurzinPortrait,
  bullets: [
    "Веб-разработчик, создаёт сайты и приложения на React и TypeScript",
    "Учит делать сайты, которые удобно открывать на любом экране",
    "Помогает собрать первый сайт с нуля и опубликовать его в интернете",
  ],
  compactBullets: [
    "Создаёт веб-проекты на React и TypeScript",
    "Учит делать сайты для разных экранов",
    "Помогает собрать и опубликовать сайт",
  ],
  metrics: [
    { value: "4", label: "года во фронтенд-разработке" },
    { value: "40+", label: "учеников выпустил" },
  ],
};

export const childrenTeachers = [...existingTeachers, ...gameTeachers, ...aiTeachers, ivanMurzin];
export const gameDevelopmentTeachers = [...gameTeachers, ...existingTeachers, ...aiTeachers, ivanMurzin];
export const neuralNetworksTeachers = [...aiTeachers, ...existingTeachers, ...gameTeachers, ivanMurzin];
export const examAndOlympiadTeachers = [pavelKrotov, ...childrenTeachers.filter((teacher) => teacher !== pavelKrotov)];
export const tutorTeachers = [
  pavelKrotov,
  grigoryChepel,
  ...childrenTeachers.filter((teacher) => teacher !== pavelKrotov && teacher !== grigoryChepel),
];
export const webDevelopmentTeachers = [
  ivanMurzin,
  grigoryChepel,
  ...childrenTeachers.filter((teacher) => teacher !== ivanMurzin && teacher !== grigoryChepel),
];
