const courseStarts = {
  dataScience: {
    title: "Как начать изучать Data Science с нуля",
    introduction: "Курс начинается с основ Python. На индивидуальных занятиях наставник поможет разобраться с кодом и подготовиться к работе с данными.",
    topics: [
      {
        title: "От таблицы к первой модели",
        description: "Научитесь читать и очищать данные, искать закономерности и строить графики. Затем обучите модель и проверите её на данных, которых она ещё не видела.",
        link: { href: "/blog/data-science-s-nulya", label: "Разобрать пример первой модели" },
      },
      {
        title: "Как выглядит проект курса",
        description: "В проекте по прогнозированию спроса вы используете историю продаж и сезонность, сравните модель с простым прогнозом и разберёте, где она ошибается.",
        link: { href: "#course-section-projects", label: "Посмотреть проекты курса" },
      },
    ],
  },
  unrealEngine: {
    title: "Как начать создавать игры в Unreal Engine 5",
    introduction: "Для старта на курсе не нужен опыт программирования. С наставником вы освоите редактор Unreal Engine 5 и соберёте игровую логику в Blueprint.",
    topics: [
      {
        title: "Что вы сделаете в редакторе",
        description: "Соберёте сцену, разместите объекты и свяжете их действия в Blueprint. Например, когда персонаж подбирает монету, она исчезает, а счёт увеличивается.",
        link: { href: "#course-section-program", label: "Посмотреть программу курса" },
      },
      {
        title: "Как выглядит первый игровой прототип",
        description: "В учебной игре со сбором монет добавите таймер, счёт и экран результата. Проверите, что игра правильно обрабатывает победу, проигрыш и перезапуск.",
        link: { href: "#course-section-projects", label: "Посмотреть игровые проекты" },
      },
    ],
  },
};

export function AdultCourseStart({ course, compact = false }: {
  course: keyof typeof courseStarts;
  compact?: boolean;
}) {
  const { title, introduction, topics } = courseStarts[course];

  return (
    <section
      aria-labelledby="course-start-heading"
      className={`relative mx-auto flex flex-col text-[#24263a] ${compact ? "w-[350px] gap-[16px] py-[32px]" : "w-[1280px] gap-[24px] py-[64px]"}`}
    >
      <div className={compact ? "grid gap-[8px]" : "grid max-w-[960px] gap-[12px]"}>
        <h2
          id="course-start-heading"
          className={`font-extrabold text-[#464a6a] ${compact ? "text-[26px] leading-[30px]" : "text-[44px] leading-[50px]"}`}
        >
          {title}
        </h2>
        <p className={compact ? "text-[16px] leading-[23px]" : "text-[21px] leading-[30px]"}>
          {introduction}
        </p>
      </div>
      <div className={compact ? "grid gap-[12px]" : "grid grid-cols-2 gap-[20px]"}>
        {topics.map(({ title: topicTitle, description, link }) => (
          <div
            key={topicTitle}
            className={`flex flex-col items-start border border-[#d9dce8] bg-[#f7f7fb] ${compact ? "gap-[8px] rounded-[20px] p-[16px]" : "gap-[12px] rounded-[24px] p-[24px]"}`}
          >
            <h3 className={`font-bold ${compact ? "text-[19px] leading-[24px]" : "text-[25px] leading-[30px]"}`}>
              {topicTitle}
            </h3>
            <p className={compact ? "text-[16px] leading-[22px]" : "text-[18px] leading-[27px]"}>
              {description}
            </p>
            <a
              className="mt-auto inline-flex min-h-[44px] items-center font-semibold text-[#464a6a] underline underline-offset-4 hover:text-[#24263a]"
              href={link.href}
            >
              {link.label}
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
