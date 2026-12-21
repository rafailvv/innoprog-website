import { ChevronRight } from "lucide-react";
import {
  absoluteUrl,
  createPageMetadata,
  JsonLd,
  webPageJsonLd,
  breadcrumbJsonLd,
  faqPageJsonLd,
} from "../seo";
import ChildrenFaq from "../children/ChildrenFaq";
import school from "../children/school/school.module.css";
import s from "./olympiads.module.css";
import { collections, collectionPath, members } from "./collections";
import { compare, moscow, pathFor, season } from "./catalog";
import { CollectionGrid } from "./Directory";

type Group = (typeof collections)[number];

export function CollectionLinks({ current }: { current?: Group }) {
  return (
    <nav aria-label="Подборки олимпиад" id="collections" className={school.container + " " + s.collections}>
      <h2>Подборки олимпиад</h2>
      {["По классу", "По направлению и формату"].map((heading, n) => (
        <div key={heading}>
          <h3>{heading}</h3>
          {collections
            .filter((c) => !!c.grade === !n && c !== current)
            .map((c) => (
              <a key={c.slug} href={collectionPath(c)}>
                {c.label}
              </a>
            ))}
        </div>
      ))}
    </nav>
  );
}

function meta(c: Group) {
  return {
    path: collectionPath(c),
    title: c.title + (c.slug === "2027" ? "" : " " + season),
    description: c.intro,
  };
}
export const collectionMetadata = (c: Group) => createPageMetadata(meta(c));

export default function Collection({ group }: { group: Group }) {
  const { path, title, description } = meta(group);
  const now = moscow();
  const grade = group.grade || 0;
  const items = members(group)
    .map((i) =>
      group.slug === "2027"
        ? { ...i, events: i.events.filter((e) => (e.end || e.date).startsWith("2027")) }
        : i,
    )
    .sort(compare(now, grade));
  const links = items.map(pathFor);
  const id = absoluteUrl(path) + "#list";
  const questions = [
    { question: group.question, answer: group.answer },
    {
      question: "Где посмотреть примеры заданий?",
      answer:
        "Откройте «Этапы и задания» в карточке. В разделе подготовки собраны варианты, разборы или рекомендации организатора. Для части материалов потребуется вход",
    },
  ];
  return (
    <>
      <JsonLd
        data={webPageJsonLd({
          path,
          name: title,
          description,
          pageType: "CollectionPage",
          primaryEntityId: id,
          significantLinks: links,
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Для детей", path: "/children" },
          { name: "Олимпиады по информатике", path: "/olympiads" },
          { name: group.label, path },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          "@id": id,
          name: title,
          numberOfItems: items.length,
          itemListElement: items.map((i, n) => ({
            "@type": "ListItem",
            position: n + 1,
            name: i.name,
            url: absoluteUrl(pathFor(i)),
          })),
        }}
      />
      <section className={school.container + " " + s.catalog}>
        <nav className={s.crumb} aria-label="Хлебные крошки">
          <a href="/children">Для детей</a>
          <ChevronRight size={15} />
          <a href="/olympiads#catalog">Олимпиады по информатике</a>
          <ChevronRight size={15} />
          <b aria-current="page">{group.label}</b>
          <span>{season}</span>
        </nav>
        <h1>{group.title}</h1>
        <p className={s.intro}>{group.intro}</p>
        {group.slug === "2027" && (
          <details className={s.intro}>
            <summary style={{ cursor: "pointer" }}>Иркутская компьютериада — 5 конкурсов в январе 2027 года</summary>
            <p>Выберите конкурс в <a href="https://forms.yandex.ru/cloud/6b093a336f1ca404d06330df">форме фестиваля</a>. Перед подачей проверьте <a href="https://kompyuteriada.eduirk.ru/index.php?Itemid=189&catid=30&id=265%3Anerealnyj-test&option=com_content&view=article">объявления организаторов</a> и положение своего конкурса</p>
            <ul>
              <li><a href="https://disk.yandex.ru/d/YxIl1xzoq_S3BA">«Естественно, Python»</a> — в анонсе указаны 8–11 классы. До 10 января зарегистрируйтесь и отправьте заявку из приложения 2 по электронной почте. Индивидуальный тур пройдёт 27 января в ИРКПО</li>
              <li><a href="https://disk.yandex.ru/i/A7eDh05Zo5I-rA">Спортивное программирование</a> — для учеников школ Иркутска, отдельно для 7–8 и 9–11 классов. Регистрация по 11 января, очный тур в ИРНИТУ 26 января. Задачи решают индивидуально на Python, Java или C++</li>
              <li><a href="https://disk.yandex.ru/i/Gnx4NmPL1fp5tQ">Программирование на платформе «1С»</a> и <a href="https://disk.yandex.ru/i/akcs4jylfsbW2A">«Сам себе web-мастер»</a> — два конкурса БГУ для 9–11 классов. Заявки по 12 января, пробное тестирование 15 января, интернет-отбор 16 января. На очный тур 18 января пригласят прошедших отбор</li>
              <li><a href="https://disk.yandex.ru/i/GuKFNsEQLxWFMA">Мини-хакатон проектировщиков</a> — команды по три человека из 9–11 классов Иркутска, Ангарска и Шелехова. Заявки по 18 января, лимит — десять команд. Защита проектов пройдёт 28 января в ИГУ</li>
            </ul>
          </details>
        )}
        <CollectionGrid
          initial={now}
          slugs={items.map((i) => i.slug)}
          grade={grade}
          year={group.slug === "2027"}
        />
        <a className={s.browse} href="/children/courses/olympiad-programming">
          Подготовка с преподавателем
        </a>
      </section>
      <JsonLd
        data={faqPageJsonLd(
          questions.map((q) => ({ ...q, answer: [q.answer] })),
          path,
        )}
      />
      <ChildrenFaq
        className={school.container + " " + school.section + " " + s.faq}
        id="faq"
        items={questions}
      />
      <CollectionLinks current={group} />
    </>
  );
}
