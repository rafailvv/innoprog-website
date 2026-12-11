import { adultTasks } from "../../app/components/practiceData";
import { Practice } from "../../app/components/Practice";
import { minimumCourseDuration } from "./standardCoursePricing";
import { adultCourseOverviewContent, type AdultCourseOverviewKey } from "./adultCourseOverviewContent";
import avitoLogo from "./python-course-avito.webp";

const sharedCourseDetails = [
  { value: "4 занятия", label: "индивидуально каждый месяц" },
  { value: "до 60 минут", label: "занятие один на один" },
  { value: "бесплатно", label: "первое занятие за 45 минут" },
];

const gettingStartedQuestion = {
  title: "Не поздно ли начинать в моём возрасте?",
  answer: <>
    Начать можно в любом возрасте. Если вы никогда не программировали, преподаватель объяснит основы на простых примерах, подберёт первые задачи по вашему уровню и поможет найти удобный темп. Получится ли у вас, можно проверить на{" "}
    <a href="/application?type=trial&entry=faq-trial" data-site-trial data-course-faq-trial aria-haspopup="dialog" className="font-semibold underline underline-offset-4">бесплатном занятии</a>
  </>,
};

const pythonQuestions = [
  gettingStartedQuestion,
  {
    title: "Нужно ли техническое образование?",
    answer:
      "Курс рассчитан на тех, кто начинает с нуля, поэтому техническое образование не нужно. Между занятиями вы пишете вопросы преподавателю в чат, он отвечает в течение дня. Практика занимает 70% обучения",
  },
  {
    title: "Успею ли я учиться, если работаю?",
    answer:
      "Начните с 4 занятий в месяц, каждое до 60 минут. Если предупредите нас не позднее чем за 3 часа до начала, занятие перенесём и оно не сгорит. Куратор поможет подстроить темп под ваш график",
  },
  {
    title: "А если не пойдёт, деньги пропадут?",
    answer:
      "При помесячной оплате вы покупаете один месяц, следующий по желанию. Отказаться от договора можно в любой момент. Вычтем занятия, проведённые или пропущенные по вашей вине, доступ и подтверждённые расходы, остаток вернём за 10 календарных дней",
  },
];

type CourseOverviewProps = { course: AdultCourseOverviewKey; compact?: boolean };

export function AdultCourseDetails({ course, compact = false }: CourseOverviewProps) {
  const { name } = adultCourseOverviewContent[course];
  const courseDetails = [{ value: minimumCourseDuration(course), label: "длится программа" }, ...sharedCourseDetails];
  const cardRadius = compact ? "rounded-[16px]" : "rounded-[32px]";
  return (
    <ul
      aria-label={`Формат курса «${name}»`}
      className={compact ? "grid w-full grid-cols-2 gap-[8px]" : "ml-[8px] grid grid-cols-[repeat(2,max-content)] gap-[12px]"}
    >
      {courseDetails.map(({ value, label }) => (
        <li
          key={label}
          className={`${cardRadius} bg-[#464a6a] text-white ${compact ? "px-[16px] py-[10px]" : "px-[20px] py-[16px]"}`}
        >
          <p className={compact ? "text-[16px] leading-[20px] font-bold" : "text-[20px] leading-[27px] font-bold"}>
            {value}
          </p>
          <p className={compact ? "text-[16px] leading-[18px]" : "mt-[2px] text-[16px] leading-[21px] text-white/80"}>
            {label}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function AdultCourseAvitoLogo({ compact = false }: { compact?: boolean }) {
  return (
    <img
      src={avitoLogo}
      alt="Авито"
      className={`block w-auto shrink-0 ${compact ? "h-[28px]" : "ml-[16px] h-[36px]"}`}
      decoding="async"
      fetchPriority="low"
    />
  );
}

export function AdultCoursePractice({ course, compact }: CourseOverviewProps) {
  return <Practice variant="adult" task={adultTasks[course]} compact={compact} />;
}

export function AdultCourseQuestions({ course, compact = false }: CourseOverviewProps) {
  const id = course === "python" ? "python-course-questions" : "adult-course-questions";
  const questions = course === "python" ? pythonQuestions : [
    gettingStartedQuestion,
    {
      title: "Нужен ли опыт или техническое образование?",
      answer: `Практику подбираем по вашему уровню. Если вы начинаете с нуля, можно начать ${adultCourseOverviewContent[course].startingPoint}. Требования к документам для программы профпереподготовки указаны в условиях обучения.`,
    },
    {
      title: "Успею ли я учиться, если работаю?",
      answer: "Можно начать с четырёх индивидуальных занятий в месяц. С преподавателем согласуете расписание, а время на самостоятельную практику разберёте на вводном занятии.",
    },
    {
      title: "Что будет с оплатой, если я решу остановиться?",
      answer: "При помесячной оплате продление абонемента по желанию. При отказе от обучения сумма возврата определяется по фактически оказанным услугам и расходам по оферте.",
    },
  ];
  return (
    <section
      aria-labelledby={id}
      className={`mx-auto flex flex-col ${compact ? "w-[350px] gap-[16px]" : "w-[1280px] gap-[40px]"}`}
    >
      <h2
        id={id}
        className={`font-extrabold text-[#464a6a] uppercase ${compact ? "text-[32px] leading-[36px]" : "text-[56px] leading-[60px]"}`}
      >
        <span className="text-[#9c78ff]">Получится</span> ли у меня?
      </h2>
      <ol className={compact ? "grid grid-cols-1" : "grid grid-cols-2 items-start gap-x-[80px] gap-y-[40px]"}>
        {questions.map(({ title, answer }, index) => (
          <li
            key={title}
            className={`grid border-t border-black ${compact ? "gap-[8px] py-[16px]" : "gap-[12px] pt-[24px]"}`}
          >
            <h3
              className={`flex gap-[8px] font-bold text-black ${compact ? "text-[20px] leading-[24px]" : "gap-[16px] text-[32px] leading-[38px] uppercase"}`}
            >
              <span aria-hidden className="shrink-0 text-[#9c78ff]">({index + 1})</span>
              {title}
            </h3>
            <p className={compact ? "text-[16px] leading-[20px] text-black" : "text-pretty text-[24px] leading-[30px] text-black"}>
              {answer}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
