import type { ReactNode } from "react";
import type { CourseFaqItem } from "../courseFaqData";

export function CourseFaqAnswer({ item, isOpen }: { item: CourseFaqItem; isOpen: boolean }) {
  return (
    <>
      {item.answer.map((paragraph) => {
        const matches = (item.links ?? [])
          .map((link) => ({ ...link, index: paragraph.indexOf(link.text) }))
          .filter((link) => link.index >= 0)
          .sort((a, b) => a.index - b.index);
        const parts: ReactNode[] = [];
        let cursor = 0;
        for (const { index, text, href } of matches) {
          if (index < cursor) continue;
          parts.push(paragraph.slice(cursor, index));
          parts.push(
            <a key={index} className="underline underline-offset-4" href={href} tabIndex={isOpen ? undefined : -1}>
              {text}
            </a>,
          );
          cursor = index + text.length;
        }
        return <p key={paragraph}>{parts}{paragraph.slice(cursor)}</p>;
      })}
    </>
  );
}
