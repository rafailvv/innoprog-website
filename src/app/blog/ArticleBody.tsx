import Link from "next/link";
import type { ArticleBlock } from "./types";
import { CodeBlock } from "./CodeBlock";
import styles from "./blog.module.css";

export function ArticleBody({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case "paragraph": return <p>{block.inline?.map((part, index) => {
      if (typeof part === "string") return part;
      if (part.type === "link") return <Link key={index} href={part.href}>{part.text}</Link>;
      if (part.type === "strong") return <strong key={index}>{part.text}</strong>;
      return <code key={index}>{part.text}</code>;
    }) ?? block.text}</p>;
    case "subheading": return <h3>{block.text}</h3>;
    case "figure": return (
      <figure className={styles.articleFigure}>
        <img src={block.src} alt={block.alt} width={block.width} height={block.height} loading="lazy" decoding="async" />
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
