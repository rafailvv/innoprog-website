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
