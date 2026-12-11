import { storyPortraitSrcSet } from "../../stories/story-data";
import { ArrowDown, ArrowRight, BookOpen, Check, ChevronDown, ChevronRight, Clock3, Gift, Laptop, Sparkles } from "lucide-react";
import Link from "next/link";
import { absoluteUrl, breadcrumbJsonLd, createPageMetadata, faqPageJsonLd, JsonLd, SITE_URL, webPageJsonLd } from "../../../seo";
import { PYTHON_START_COURSE } from "../../../freeCourse";
import ChildrenTeachers from "../../school/ChildrenTeachers";
import ChildrenShell from "../../ChildrenShell";
import { childrenCoursePaths, childrenPythonStartPath } from "../course-paths";
import FirstProgram from "./FirstProgram";
import styles from "./page.module.css";

const courseName = PYTHON_START_COURSE.title;
const courseDescription = "Бесплатный онлайн-курс Python для школьников с нуля. 19 уроков в своём темпе, задачи с автопроверкой и первая программа в браузере";
const photoPath = "/children/school";
const socialImage = "/og/children-python-start-v2.png";

export const metadata = createPageMetadata({
  title: "Первые шаги в Python — бесплатный курс для школьников",
  description: courseDescription,
  path: childrenPythonStartPath,
  ogImage: socialImage,
  ogImageSize: { width: 1200, height: 630 },
  ogImageAlt: "Бесплатный курс «Первые шаги в Python» для школьников, на фото ученик ИННОПРОГ Эльдар",
});

const breadcrumbs = [
  { name: "Главная", path: "/" },
  { name: "Программирование для детей", path: "/children" },
  { name: courseName, path: childrenPythonStartPath },
];

const facts = [
  { icon: BookOpen, title: "19 уроков", description: "Короткая теория и задания" },
  { icon: Clock3, title: "В своём темпе", description: "Можно сделать паузу и вернуться" },
  { icon: Laptop, title: "В браузере", description: "Редактор кода уже в кабинете" },
];

const program = [
  { title: "Первые программы", result: "Выведешь текст, посчитаешь числа и научишь программу принимать данные" },
  { title: "Условия", result: "Напишешь правила, по которым программа выбирает, что делать" },
  { title: "Строки и списки", result: "Найдёшь нужный символ, соберёшь список и добавишь в него новые элементы" },
  { title: "Словари и множества", result: "Найдёшь значение по ключу и проверишь, есть ли нужный элемент в наборе" },
  { title: "Циклы", result: "Запустишь обратный отсчёт и посчитаешь сумму в списке" },
  { title: "Функции и итоговая практика", result: "Соберёшь программу, которая считает стоимость заказа с доставкой" },
];

const questions = [
  { question: "Можно начать без опыта программирования?", answer: "Да, курс начинается с первой команды Python. Школьнику пригодится умение пользоваться браузером и набирать текст на клавиатуре" },
  { question: "Что нужно для занятий?", answer: "Компьютер или ноутбук с интернетом. Уроки, задания и редактор кода открываются в браузере. Устанавливать Python отдельно не нужно" },
  { question: "Как ребёнок узнает, что решил задачу правильно?", answer: "Задания проверяются в кабинете. Можно посмотреть результат, исправить решение и отправить его ещё раз. Если возникнет вопрос, в кабинете можно обратиться к ИИ-помощнику" },
  { question: "Нужно ли оплачивать доступ?", answer: "Доступ к урокам и заданиям бесплатный. Для начала нужно зарегистрироваться в учебном кабинете ИННОПРОГ" },
  { question: "Как продолжить после курса?", answer: "Если ребёнок захочет делать свои проекты с преподавателем, можно перейти на индивидуальный курс Python для детей", link: true },
];

function StartLink() {
  return (
    <a className={styles.primary} href={PYTHON_START_COURSE.href}>
      Начать бесплатно <ArrowRight aria-hidden="true" size={21} />
    </a>
  );
}

export default function PythonStartPage() {
  const courseId = absoluteUrl(childrenPythonStartPath) + "#course";

  return (
    <>
      <JsonLd data={webPageJsonLd({ path: childrenPythonStartPath, name: courseName, description: courseDescription, primaryEntityId: courseId })} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <JsonLd data={faqPageJsonLd(questions.map(({ question, answer }) => ({ question, answer: [answer] })), childrenPythonStartPath)} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Course",
        "@id": courseId,
        name: courseName,
        url: absoluteUrl(childrenPythonStartPath),
        description: courseDescription,
        image: absoluteUrl(socialImage),
        provider: { "@id": SITE_URL + "/#organization", name: "ИННОПРОГ" },
        hasCourseInstance: { "@type": "CourseInstance", courseMode: "online" },
        isAccessibleForFree: true,
        inLanguage: "ru-RU",
      }} />
      <ChildrenShell className={styles.shell} compactHeader applicationHref="/application?type=trial">
        <main className={styles.main}>
          <section className={styles.hero} aria-labelledby="course-title">
            <div className={styles.container}>
              <nav className={styles.breadcrumb} aria-label="Хлебные крошки">
                <Link prefetch={false} href="/children">Программирование для детей</Link>
                <ChevronRight size={14} aria-hidden="true" />
                <span aria-current="page">{courseName}</span>
              </nav>
              <div className={styles.heroGrid}>
                <div className={styles.heroCopy}>
                  <span className={styles.label}>Бесплатный курс для школьников</span>
                  <h1 id="course-title">Первые шаги{" "}<br />в <span>Python</span></h1>
                  <p>Напиши первую программу и реши задачи с автопроверкой. Начни с пары строк кода и собери программу, которая сама считает стоимость заказа</p>
                  <div className={styles.heroActions}>
                    <StartLink />
                    <a className={styles.inlineLink} href="#program">Смотреть программу <ArrowDown aria-hidden="true" size={16} /></a>
                  </div>
                </div>
                <div className={styles.heroVisual}>
                  <picture>
                    <source type="image/avif" srcSet={storyPortraitSrcSet(1)} sizes="(max-width: 767px) calc(100vw - 40px), min(48vw, 650px)" />
                    <img src={photoPath + "/review-2.webp"} alt="Эльдар улыбается на прогулке" width={995} height={559} fetchPriority="high" />
                  </picture>
                  <Link prefetch={false} className={styles.photoCredit} href="/children/stories/eldar">Эльдар, ученик ИННОПРОГ <ArrowRight size={14} aria-hidden="true" /></Link>
                  <div className={styles.heroNote} aria-hidden="true"><span><Check size={18} strokeWidth={3} /></span><code>print("Привет!")</code></div>
                  <Sparkles className={styles.heroSparkle} aria-hidden="true" size={48} strokeWidth={1.6} />
                </div>
              </div>
              <ul className={styles.facts} aria-label="Формат курса">
                {facts.map(({ icon: Icon, title, description }) => (
                  <li key={title}>
                    <span className={styles.factIcon}><Icon aria-hidden="true" size={23} /></span>
                    <div><b>{title}</b><span>{description}</span></div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section id="practice" className={`${styles.container} ${styles.section} ${styles.practice}`} aria-labelledby="practice-title">
            <div>
              <span className={styles.label}>Задание из первого урока</span>
              <h2 id="practice-title">Попробуй свой первый код</h2>
              <p>Представь, что на выставке печатают браслет с надписью «Вход открыт!». Команда <code>print()</code> выводит текст. Запусти пример и посмотри, что получится, если написать команду дважды</p>
            </div>
            <FirstProgram />
          </section>

          <section id="program" className={styles.program} aria-labelledby="program-title">
            <div className={`${styles.container} ${styles.section} ${styles.programGrid}`}>
              <div>
                <h2 id="program-title">Что будет на курсе</h2>
                <p>От первой команды до программы, которая сама посчитает стоимость заказа и доставки</p>
                <div className={styles.bonus}>
                  <span><Gift aria-hidden="true" size={24} /></span>
                  <div><h3>Гайд после курса</h3><p>Как задавать вопросы нейросети и проверять код, который она предлагает</p></div>
                </div>
              </div>
              <ol className={styles.programList}>
                {program.map(({ title, result }, index) => (
                  <li key={title}>
                    <span className={styles.programNumber}>{String(index + 1).padStart(2, "0")}</span>
                    <div><h3>{title}</h3><p>{result}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className={`${styles.container} ${styles.section} ${styles.startSteps}`} aria-labelledby="steps-title">
            <figure>
              <img src={photoPath + "/review-1.webp"} alt="Амир за компьютером" width={700} height={393} loading="lazy" decoding="async" />
              <figcaption><Link prefetch={false} href="/children/stories/amir">Амир, ученик ИННОПРОГ <ArrowRight size={15} aria-hidden="true" /></Link></figcaption>
            </figure>
            <div>
              <h2 id="steps-title">Как начать заниматься</h2>
              <ol>
                <li><b>Открой учебный кабинет</b><span>Зарегистрируйся, чтобы сохранять прогресс</span></li>
                <li><b>Пройди первый урок</b><span>Открой редактор и запусти свою программу</span></li>
                <li><b>Решай задачи в своём темпе</b><span>Кабинет проверит ответы, а к урокам можно возвращаться</span></li>
              </ol>
            </div>
          </section>

          <ChildrenTeachers className={styles.container} />

          <section className={`${styles.container} ${styles.faq}`} aria-labelledby="faq-title">
            <h2 id="faq-title">Вопросы родителей</h2>
            <div>
              {questions.map(({ question, answer, link }) => (
                <details key={question}>
                  <summary>{question}<ChevronDown size={20} aria-hidden="true" /></summary>
                  <p>{answer}{link && <><br /><Link prefetch={false} href={childrenCoursePaths.python}>Посмотреть программу с преподавателем</Link></>}</p>
                </details>
              ))}
            </div>
          </section>

          <section className={`${styles.container} ${styles.final}`} aria-labelledby="final-title">
            <div>
              <h2 id="final-title">Готов написать первую программу?</h2>
              <p>Открой курс и попробуй Python на первом задании</p>
            </div>
            <StartLink />
          </section>
        </main>
      </ChildrenShell>
    </>
  );
}
