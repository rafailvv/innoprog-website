import {
  absoluteUrl,
  createPageMetadata,
  JsonLd,
  webPageJsonLd,
  breadcrumbJsonLd,
  faqPageJsonLd,
} from "../seo";
import { childrenCoursePaths } from "../children/courses/course-paths";
import ChildrenFaq from "../children/ChildrenFaq";
import school from "../children/school/school.module.css";
import s from "./olympiads.module.css";
import { catalog, moscow, pathFor, season } from "./catalog";
import { CollectionLinks } from "./Collection";
import Directory from "./Directory";

export const dynamic = "force-dynamic";
const path = "/olympiads";
const title = "Олимпиады по информатике для школьников " + season;
const description =
  `Каталог олимпиад по информатике для 1–11 классов на ${season} учебный год. Календарь, регистрация, уровни РСОШ, задания прошлых лет и подбор по опыту`;
export const metadata = createPageMetadata({ path, title, description });

const questions = [
  [
    "Почему у одной олимпиады несколько карточек?",
    "У профилей могут различаться классы, сроки, задания и уровни. Каждая карточка относится к конкретному направлению. В НТО разработка игр и виртуальная реальность входят в одну строку перечня, но проходят в разные дни",
  ],
  [
    "Что означают I, II и III уровни?",
    "Это уровень конкретного профиля в перечне Минобрнауки на учебный год. ВсОШ проходит отдельно. Условия приёма по диплому уточните в правилах выбранного вуза",
  ],
  [
    "Чем сложность отличается от уровня олимпиады?",
    "Сложность показывает, с какой подготовкой комфортно начинать. Мы оцениваем задания первого этапа и учитываем доступные отзывы участников. Для МОШ, «Бельчонка» и «Пути в IT» оценка меняется в зависимости от класса",
  ],
  [
    "Как понять, куда ещё можно успеть?",
    "Включите фильтр «Можно участвовать сейчас» и выберите класс. Дата тура и срок регистрации могут различаться. Проверьте наличие мест на сайте организатора до поездки",
  ],
  [
    "Где найти разборы школьного этапа ВсОШ?",
    "Откройте нужный профиль ВсОШ и выберите регион в разделе «Школьный этап по регионам». Для каждой группы на платформе «Сириус.Курсы» есть разборы по классам, время на решение и максимальный балл",
  ],
  [
    "Все соревнования бесплатные?",
    "У части тренировочных конкурсов есть организационный взнос. Известную сумму показываем на карточке. Перед заявкой проверьте актуальные условия у организатора",
  ],
  [
    "Можно ли участвовать онлайн?",
    "Выберите формат «Онлайн», чтобы найти дистанционные соревнования. «Онлайн → очно» означает, что отбор можно пройти из дома, а на следующий этап понадобится приехать",
  ],
  [
    "Где посмотреть прошлые годы и задания?",
    "В календаре выберите учебный год. Ссылки на архивы заданий, разборы и примеры есть на страницах олимпиад. Даты прошлых сезонов приведены для сравнения",
  ],
  [
    "Как работает подбор по описанию?",
    "В одном сообщении укажите класс, знакомые темы, прошлые результаты и цель. Диапазон шансов на первый отбор — ориентир по вашему рассказу. Для более точной самооценки решите прошлогодний вариант на время",
  ],
  [
    "Где хранится избранное?",
    "У гостя закладки остаются в текущем браузере. При подтверждённом входе в Платформу список хранится в аккаунте INNOPROG и доступен на других устройствах. Гостевой список хранится отдельно",
  ],
].map(([question, answer]) => ({ question, answer }));

export default function Page() {
  const id = absoluteUrl(path) + "#list";
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path,
          name: title,
          description,
          pageType: "CollectionPage",
          primaryEntityId: id,
          significantLinks: ["/children", childrenCoursePaths.olympiad, ...catalog.map(pathFor)],
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Для детей", path: "/children" },
          { name: title, path },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          "@id": id,
          name: title,
          numberOfItems: catalog.length,
          itemListElement: catalog.map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.name,
            url: absoluteUrl(pathFor(item)),
          })),
        }}
      />
      <Directory
        initial={moscow()}
        useGateway={Boolean(process.env.OLYMPIAD_GATEWAY_SECRET?.trim().length >= 32)}
      />
      <JsonLd
        data={faqPageJsonLd(
          questions.map((q) => ({ ...q, answer: [q.answer] })),
          path,
        )}
      />
      <CollectionLinks />
      <ChildrenFaq
        className={school.container + " " + school.section + " " + s.faq}
        id="faq"
        items={questions}
      />
    </>
  );
}
