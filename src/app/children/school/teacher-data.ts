import dzhambulatPortrait from "../../../imports/shared/teachers/dzhambulat-tadzhidinov-cutout.webp";
import danilaPortrait from "../../../imports/shared/teachers/danila-drobyshev-cutout.webp";
import sergeyPortrait from "../../../imports/shared/teachers/sergey-popkovich-cutout.webp";
import pavelPortrait from "../../../imports/shared/teachers/pavel-myagchilov-cutout.webp";
import polinaPortrait from "../../../imports/shared/teachers/polina-karaeva-cutout.webp";
import data from "./source-data.json";
const a = data.assets;
export type TeacherCardData = {
  name: string;
  image: string;
  bullets: string[];
  portraitSize?: "large" | "largeRaised";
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
  {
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
  },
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

export const childrenTeachers = [...existingTeachers, ...gameTeachers];
export const gameDevelopmentTeachers = [...gameTeachers, ...existingTeachers];
export const olympiadTeachers = [pavelKrotov, ...childrenTeachers.filter((teacher) => teacher !== pavelKrotov)];
