"use client";

import { useNearViewport } from "./NearViewportImage";
import animationAvif from "./ai-showcase/ai-development-demo.avif";
import animationGif from "./ai-showcase/ai-development-demo.gif";
import animationWebp from "./ai-showcase/ai-development-demo.webp";
import poster from "./ai-showcase/ai-development-poster.webp";
import styles from "./AiLearningShowcase.module.css";

const width = 896;
const height = 546;
const motionAllowed = "(prefers-reduced-motion: no-preference)";

export default function AiDevelopmentDemo() {
  const [container, nearViewport] = useNearViewport<HTMLDivElement>();
  return (
    <div ref={container} className={styles.demo}>
      <img
        src={poster}
        alt="Запись разработки с ИИ: ввод задачи, траектория, изменения в коде, тесты и готовая киноафиша"
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
      />
      {nearViewport && <picture>
        <source media={motionAllowed} type="image/avif" srcSet={animationAvif} />
        <source media={motionAllowed} type="image/webp" srcSet={animationWebp} />
        <source media={motionAllowed} type="image/gif" srcSet={animationGif} />
        <img src={poster} alt="" width={width} height={height} loading="lazy" />
      </picture>}
    </div>
  );
}
