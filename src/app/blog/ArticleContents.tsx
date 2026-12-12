"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./blog.module.css";

type Entry = { id: string; title: string };

export function ArticleContents({ entries, heading = "В этой статье" }: { entries: Entry[]; heading?: string }) {
  const panel = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("");

  useEffect(() => {
    const targets = entries.map(({ id }) => document.getElementById(id));
    const first = targets[0];
    if (!first) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      // Follow the reading position below the fixed header, even on short screens.
      const offset = parseFloat(getComputedStyle(first).scrollMarginTop) || 0;
      const line = offset + (window.innerHeight - offset) * 0.2;
      let current = "";
      for (const target of targets) {
        if (!target) continue;
        if (target.getBoundingClientRect().top > line) break;
        current = target.id;
      }
      setActive(current);
    };

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(document.body);
    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [entries]);

  useEffect(() => {
    const container = panel.current;
    const link = container?.querySelector('[aria-current="location"]');
    if (!container || !link || container.scrollHeight <= container.clientHeight) return;
    const bounds = container.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    // Scroll only the contents panel, never the reader's page.
    if (item.top < bounds.top) container.scrollTop += item.top - bounds.top - 12;
    else if (item.bottom > bounds.bottom) container.scrollTop += item.bottom - bounds.bottom + 12;
  }, [active]);

  return (
    <aside className={styles.toc} aria-labelledby="article-toc-title">
      <div className={styles.tocInner} ref={panel}>
        <h2 id="article-toc-title">{heading}</h2>
        <ol>
          {entries.map(({ id, title }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={active === id ? "location" : undefined}>{title}</a>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}
