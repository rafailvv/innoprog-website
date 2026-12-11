import codeArt from "./course-learning-art/data-science/python.webp";
import dataArt from "./course-learning-art/data-science/data.webp";
import forecastArt from "./course-learning-art/data-science/forecast.webp";
import modelArt from "./course-learning-art/data-science/model.webp";
import controllerArt from "./course-learning-art/controller.webp";
import interfaceArt from "./course-learning-art/interface.webp";
import serverArt from "./course-learning-art/server.webp";
import testingArt from "./course-learning-art/testing.webp";
import type { AdultCourseOverviewKey } from "./adultCourseOverviewContent";

export type LearningStep = {
  title: string;
  description: string;
  artwork: string;
};

type CourseLearningContent = {
  title: string;
  introduction: string;
  steps: readonly LearningStep[];
};

export const courseLearningContent: Record<AdultCourseOverviewKey, CourseLearningContent> = {
  python: {
    title: "Python с\u00a0нуля",
    introduction: "Курс начинается с основ Python. Дальше вы научитесь работать с базами данных и писать серверный код для веб-приложений и Telegram-ботов",
    steps: [
      {
        title: "Напишете код",
        description: "Разберётесь с условиями, циклами и функциями и соберёте первые программы",
        artwork: codeArt,
      },
      {
        title: "Освоите SQL",
        description: "Научитесь хранить данные в PostgreSQL, фильтровать записи и объединять таблицы",
        artwork: dataArt,
      },
      {
        title: "Создадите веб-сервис",
        description: "Разберётесь, как устроен сайт на Django и как написать API на FastAPI",
        artwork: serverArt,
      },
      {
        title: "Соберёте бота",
        description: "Напишете Telegram-бота, который принимает команды и обрабатывает запросы",
        artwork: interfaceArt,
      },
    ],
  },
  dataScience: {
    title: "Data Science с\u00a0нуля",
    introduction: "Курс начинается с основ Python. Затем вы научитесь очищать и анализировать данные, строить модели машинного обучения и проверять точность прогнозов",
    steps: [
      {
        title: "Освоите Python",
        description: "Напишете первые скрипты и разберёте их с наставником",
        artwork: codeArt,
      },
      {
        title: "Разберёте данные",
        description: "Очистите таблицу, найдёте закономерности и построите графики",
        artwork: dataArt,
      },
      {
        title: "Проверите модель",
        description: "Обучите модель и оцените её точность на новых данных",
        artwork: modelArt,
      },
      {
        title: "Сделаете прогноз",
        description: "Сравните модель с простым прогнозом спроса по истории продаж",
        artwork: forecastArt,
      },
    ],
  },
  frontend: {
    title: "Frontend с\u00a0нуля",
    introduction: "Курс frontend-разработки начинается с HTML и CSS. Затем с JavaScript и TypeScript вы сделаете страницы интерактивными и соберёте приложение на React",
    steps: [
      {
        title: "Сверстаете сайт",
        description: "Соберёте страницу на HTML и CSS и подстроите её под разные экраны",
        artwork: interfaceArt,
      },
      {
        title: "Добавите логику",
        description: "На JavaScript и TypeScript обработаете ввод в формах и действия пользователя",
        artwork: codeArt,
      },
      {
        title: "Освоите React",
        description: "Разделите страницу на компоненты и подключите данные из API",
        artwork: serverArt,
      },
      {
        title: "Соберёте магазин",
        description: "Сделаете каталог с фильтрами и корзиной и проверите основные сценарии",
        artwork: testingArt,
      },
    ],
  },
  dataAnalyst: {
    title: "Аналитика данных с\u00a0нуля",
    introduction: "Курс начинается с Excel и Google Таблиц. Дальше вы освоите SQL и Python, научитесь считать бизнес-метрики и собирать отчёты в DataLens",
    steps: [
      {
        title: "Подготовите данные",
        description: "Приведёте выгрузки к общему формату и проверите таблицы на ошибки",
        artwork: dataArt,
      },
      {
        title: "Напишете SQL-запросы",
        description: "Будете фильтровать и объединять данные, считать показатели в PostgreSQL",
        artwork: codeArt,
      },
      {
        title: "Проверите гипотезу",
        description: "Разберётесь в статистике и оцените результат A/B-теста по выбранной метрике",
        artwork: testingArt,
      },
      {
        title: "Соберёте дашборд",
        description: "Сделаете отчёт в DataLens с графиками и фильтрами для команды поддержки",
        artwork: forecastArt,
      },
    ],
  },
  cpp: {
    title: "C++ с\u00a0нуля",
    introduction: "Курс начинается с небольших программ на C++. Дальше вы разберётесь в алгоритмах и структурах данных, научитесь собирать, отлаживать и тестировать приложения",
    steps: [
      {
        title: "Освоите C++",
        description: "Напишете первые программы с условиями, циклами и функциями",
        artwork: codeArt,
      },
      {
        title: "Разберёте алгоритмы",
        description: "Подберёте структуры данных для поиска, сортировки и хранения записей",
        artwork: modelArt,
      },
      {
        title: "Соберёте приложение",
        description: "Настроите сборку через CMake и разберётесь, как искать ошибки в отладчике",
        artwork: serverArt,
      },
      {
        title: "Проверите программу",
        description: "Сделаете консольный менеджер задач и проверите работу его команд",
        artwork: testingArt,
      },
    ],
  },
  mobileDeveloper: {
    title: "Мобильная разработка",
    introduction: "Курс мобильной разработки начинается с Dart. Дальше вы освоите Flutter, научитесь связывать экраны, получать данные из API и сохранять их на устройстве",
    steps: [
      {
        title: "Освоите Dart",
        description: "Напишете первые программы и разберёте асинхронный код",
        artwork: codeArt,
      },
      {
        title: "Соберёте экраны",
        description: "Соберёте интерфейс на Flutter и настроите навигацию",
        artwork: interfaceArt,
      },
      {
        title: "Подключите данные",
        description: "Подключите API и сохраните данные на устройстве",
        artwork: serverArt,
      },
      {
        title: "Сделаете приложение",
        description: "Сделаете трекер привычек с целями и историей прогресса",
        artwork: testingArt,
      },
    ],
  },
  unrealEngine: {
    title: "Unreal Engine 5 с\u00a0нуля",
    introduction: "Курс начинается со знакомства с редактором Unreal Engine 5. Игровую логику вы соберёте в Blueprint, поэтому опыт программирования для старта не нужен",
    steps: [
      {
        title: "Соберёте сцену",
        description: "Разместите объекты, настроите освещение и камеру",
        artwork: interfaceArt,
      },
      {
        title: "Освоите Blueprint",
        description: "Настроите игровую логику, например начисление очков за монеты",
        artwork: modelArt,
      },
      {
        title: "Сделаете интерфейс",
        description: "Добавите счёт, таймер и экран результата с помощью UMG",
        artwork: codeArt,
      },
      {
        title: "Соберёте игру",
        description: "Сделаете игру со сбором монет и проверите победу, проигрыш и перезапуск",
        artwork: controllerArt,
      },
    ],
  },
  java: {
    title: "Java с\u00a0нуля",
    introduction: "Курс начинается с Java Core. Дальше вы разберётесь в ООП, научитесь работать с PostgreSQL и писать серверные приложения на Spring Boot",
    steps: [
      {
        title: "Освоите Java",
        description: "Напишете первые программы, разберётесь с коллекциями, классами и исключениями",
        artwork: codeArt,
      },
      {
        title: "Подключите базу",
        description: "Напишете запросы на SQL и свяжете Java-приложение с PostgreSQL через Hibernate",
        artwork: dataArt,
      },
      {
        title: "Создадите REST API",
        description: "Соберёте сервис управления задачами на Spring Boot с пользователями и статусами",
        artwork: serverArt,
      },
      {
        title: "Проверите сервис",
        description: "Напишете тесты для основных сценариев и запустите приложение в Docker",
        artwork: testingArt,
      },
    ],
  },
  mlEngineer: {
    title: "ML-инженерия с\u00a0нуля",
    introduction: "Курс начинается с Python для машинного обучения. Дальше вы научитесь готовить данные, обучать модели и запускать их в виде сервиса с API и мониторингом",
    steps: [
      {
        title: "Освоите Python",
        description: "Разберётесь в основах языка и научитесь организовывать код ML-проекта",
        artwork: codeArt,
      },
      {
        title: "Подготовите признаки",
        description: "Проверите качество исходных данных и соберёте признаки для модели с помощью SQL",
        artwork: dataArt,
      },
      {
        title: "Проверите модель",
        description: "Сравните несколько решений по метрикам и оцените качество на новых данных",
        artwork: modelArt,
      },
      {
        title: "Запустите ML-сервис",
        description: "Сделаете API для предсказаний на FastAPI, запустите его в Docker и разберёте мониторинг",
        artwork: serverArt,
      },
    ],
  },
};
