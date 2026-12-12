import { BillDemo } from "./BillDemo";
import AiDevelopmentDemo from "../components/AiDevelopmentDemo";
import { BlogImage } from "./BlogImage";
import Link from "next/link";
import type { ArticleBlock } from "./types";
import { CodeBlock } from "./CodeBlock";
import styles from "./blog.module.css";

export function ArticleBody({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case "paragraph": return <p>{block.inline?.map((part, index) => {
      if (typeof part === "string") return part;
      if (part.type === "download") return <a key={index} download href={part.href}>{part.text}</a>;
      if (part.type === "link") return <Link key={index} href={part.href}>{part.text}</Link>;
      if (part.type === "strong") return <strong key={index}>{part.text}</strong>;
      return <code key={index}>{part.text}</code>;
    }) ?? block.text}</p>;
    case "subheading": return <h3>{block.text}</h3>;
    case "billDemo": return <BillDemo />;
    case "signIn": return (
      <figure className={styles.articleAnimation}>
        <div className={styles.signIn}>
          {[
            { src: "/blog/images/harness-login.webp", alt: "Кнопка «Войти через INNOPROG» в Harness" },
            { src: "/blog/images/harness-cabinet.webp", alt: "Кнопка «Подтвердить вход» в личном кабинете" },
          ].map(image => (
            <a key={image.src} href={image.src} target="_blank" rel="noopener noreferrer">
              <BlogImage image={{ ...image, width: 1200, height: 1400 }} variant="diagram" />
            </a>
          ))}
        </div>
        <figcaption>{block.caption}</figcaption>
      </figure>
    );
    case "aiDemo": return (
      <figure className={styles.articleAnimation}>
        <AiDevelopmentDemo />
        <figcaption>{block.caption}</figcaption>
      </figure>
    );
    case "figure": return (
      <figure className={styles.articleFigure}>
        {block.expandable ? (
          <a className={styles.expand} href={block.src} target="_blank" rel="noopener noreferrer">
            <BlogImage image={block} variant="diagram" />
          </a>
        ) : <BlogImage image={block} variant="diagram" />}
        {block.caption && <figcaption>{block.caption}</figcaption>}
      </figure>
    );
    case "links": return <ul>{block.items.map((item) => <li key={item.href}><Link href={item.href}>{item.text}</Link></li>)}</ul>;
    case "list": return block.ordered ? <ol>{block.items.map((item) => <li key={item}>{item}</li>)}</ol> : <ul>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>;
    case "note": return <aside className={styles.note}><strong>{block.title}</strong><p>{block.text}</p></aside>;
    case "code": return <CodeBlock block={block} />;
    case "table": return (
      <div className={styles.tableScroll} role="region" aria-label={block.caption} tabIndex={0}>
        <table><caption>{block.caption}</caption><thead><tr>{block.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead>
          <tbody>{block.rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    );
  }
}
