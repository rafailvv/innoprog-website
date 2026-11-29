"use client";

import { useEffect, useRef, useState } from "react";
import animationAvif from "./ai-showcase/ai-development-demo.avif";
import animationGif from "./ai-showcase/ai-development-demo.gif";
import animationWebp from "./ai-showcase/ai-development-demo.webp";
import poster from "./ai-showcase/ai-development-poster.webp";
import styles from "./AiLearningShowcase.module.css";

const width = 896;
const height = 546;

export default function AiDevelopmentDemo() {
  const demo = useRef<HTMLDivElement>(null);
  const [shouldAnimate, setShouldAnimate] = useState(false);

  useEffect(() => {
    const element = demo.current;
    if (!element) return;

    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;

    function observeWhenMotionIsAllowed() {
      observer?.disconnect();

      if (motion?.matches) {
        setShouldAnimate(false);
        return;
      }

      if (typeof IntersectionObserver === "undefined") {
        setShouldAnimate(true);
        return;
      }

      observer = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return;
        setShouldAnimate(true);
        observer?.disconnect();
      }, { rootMargin: "500px 0px" });
      if (element) observer.observe(element);
    }

    observeWhenMotionIsAllowed();
    motion?.addEventListener?.("change", observeWhenMotionIsAllowed);
    return () => {
      observer?.disconnect();
      motion?.removeEventListener?.("change", observeWhenMotionIsAllowed);
    };
  }, []);

  return (
    <div ref={demo} className={styles.demo}>
      <img
        src={poster}
        alt="Запись разработки с ИИ: ввод задачи, траектория, изменения в коде, тесты и готовая киноафиша"
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
      />
      {shouldAnimate && (
        <picture>
          <source type="image/avif" srcSet={animationAvif} />
          <source type="image/webp" srcSet={animationWebp} />
          <img
            src={animationGif}
            alt=""
            width={width}
            height={height}
            onError={({ currentTarget }) => { currentTarget.style.visibility = "hidden"; }}
          />
        </picture>
      )}
    </div>
  );
}
