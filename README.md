
  # Pixel-perfect UI Recreation

  This is a code bundle for Pixel-perfect UI Recreation. The original project is available at https://www.figma.com/design/VU16XuRajHLTGqZ7Kkqrg1/Pixel-perfect-UI-Recreation.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

## Счётчики Метрики для направлений

Пути курсов и страниц благодарности сопоставлены в `src/app/courseApplications.ts`.
В `src/app/courseMetrikaCounters.ts` укажите публичный ID для каждого направления.
Каждый счётчик получает просмотры лендинга и своей страницы `/thanks/<направление>`.
Взрослые направления также получают просмотры своих тарифов и каталога
`/free-courses` при переходе из курса или его тарифов.
Для цели «Посещение страниц» укажите точный путь из `/thanks/`. Параметр `type`
выбирает текст и промокод на странице и в просмотр счётчика направления не передаётся.
Общие заявки сайта продолжают открывать `/application/success`.

В счётчике с ограничением адресов добавьте в дополнительные адреса URL страницы
«Спасибо». Для взрослого курса добавьте также страницу тарифов и `/free-courses`. Цель посещения курса можно
настроить на URL его лендинга. События `application_success`, `contact_phone`,
`contact_telegram` и `contact_whatsapp` совместимы с существующими целями.
Контакты MAX и email используют `contact_max` и `contact_email`.

Для кнопок используйте цели типа «Целевое событие» с точным совпадением идентификатора.

| Действие | Идентификатор |
| --- | --- |
| Открыт набор на обучение | `cta_hero_enrollment` |
| Бесплатное занятие в шапке | `cta_header_trial` |
| Бесплатное занятие на первом экране | `cta_hero_trial` |
| Консультация на первом экране | `cta_hero_consultation` |
| Запись в блоке бесплатного занятия | `cta_trial_section` |
| Заявка на оплату работодателем | `cta_employer_application` |
| Бесплатное занятие в частых вопросах | `cta_trial_faq` |
| Бесплатный урок в подвале | `cta_trial_footer` |
| Отправить встроенную форму | `cta_inline_submit` |
| Отправить форму в окне | `cta_modal_submit` |
| Узнать подробнее о тарифе | `cta_tariff_enrollment` |
| Посмотреть бесплатно на странице курса | `cta_courses_free` |
| Попробовать бесплатно на странице тарифов | `cta_tariff_free_course` |
| Посмотреть тарифы | `cta_view_tariffs` |
| Помесячная оплата | `cta_view_monthly_tariffs` |
| Программа курса | `cta_course_program` |
| Подобрать курс в шапке детской страницы | `cta_header_course_selection` |
| Подобрать направление в детском мобильном меню | `cta_menu_course_selection` |

Цели кликов подходят для анализа шагов до заявки. Для подтверждённой заявки
используйте событие `application_success` или посещение её страницы «Спасибо».
