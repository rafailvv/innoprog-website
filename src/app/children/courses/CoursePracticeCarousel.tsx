"use client";

import { useEffect, useRef, useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "../../components/ui/carousel";
import styles from "./course.module.css";
import type { CourseExample } from "./course-data";

export default function CoursePracticeCarousel({ examples, label }: {
  examples: CourseExample[];
  label: string;
}) {
  const [api, setApi] = useState<CarouselApi>();
  const [activeIndex, setActiveIndex] = useState(0);
  const [allowsMotion, setAllowsMotion] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [loadedAnimation, setLoadedAnimation] = useState<string>();
  const media = useRef<HTMLDivElement>(null);
  const showTimeline = examples.length > 1;

  useEffect(() => {
    if (!showTimeline || !media.current) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setAllowsMotion(!motion.matches);
    syncMotion();
    motion.addEventListener("change", syncMotion);

    const visiblePortion = 0.35;
    const observer = new IntersectionObserver(([entry]) => setIsInView(entry.intersectionRatio >= visiblePortion), {
      threshold: visiblePortion,
    });
    observer.observe(media.current);
    return () => {
      motion.removeEventListener("change", syncMotion);
      observer.disconnect();
    };
  }, [showTimeline]);

  useEffect(() => {
    if (!api) return;
    const updateIndex = () => setActiveIndex(api.selectedScrollSnap());
    updateIndex();
    api.on("select", updateIndex);
    api.on("reInit", updateIndex);
    return () => {
      api.off("select", updateIndex);
      api.off("reInit", updateIndex);
    };
  }, [api]);

  const activeAnimation = examples[activeIndex]?.animation;
  const canPlay = Boolean(api) && allowsMotion && isInView;
  const canAdvance = canPlay && (!activeAnimation || loadedAnimation === activeAnimation.src);

  const carousel = (
    <Carousel
      className={styles.practiceCarousel}
      data-animated={examples.some(({ animation }) => animation) || undefined}
      aria-label={label}
      aria-roledescription="карусель"
      opts={{ loop: examples.length > 1, breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } } }}
      tabIndex={0}
      setApi={setApi}
      onClickCapture={(event) => {
        if (event.detail === 0) event.currentTarget.focus({ preventScroll: true });
      }}
    >
      <CarouselContent className={styles.practiceTrack}>
        {examples.map(({ title, image, animation, studentPhoto, miniApp }, index) => (
          <CarouselItem key={title} aria-label={title} aria-roledescription="слайд" aria-hidden={index !== activeIndex}>
            <picture>
              {animation ? (
                canPlay && index === activeIndex && (
                  <source type="image/webp" srcSet={animation.src} />
                )
              ) : (
                <source
                  type="image/avif"
                  srcSet={`${image.src.replace(/\.webp$/, "-v2-640.avif")} 640w, ${image.src.replace(/\.webp$/, "-v2-1200.avif")} 1200w`}
                  sizes="(max-width: 899px) calc(100vw - 32px), 45vw"
                />
              )}
              <img
                className={styles.practiceImage}
                src={image.src}
                alt={image.alt}
                width={animation ? 560 : 1200}
                height={animation ? 315 : 800}
                onLoad={animation && ((event) => {
                  if (event.currentTarget.currentSrc.endsWith(animation.src)) setLoadedAnimation(animation.src);
                })}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </picture>
            {miniApp && (
              <img className={styles.practiceMiniApp} {...miniApp} loading="lazy" decoding="async" draggable={false} />
            )}
            {studentPhoto && (
              <img
                className={styles.practiceStudentPhoto}
                src={studentPhoto.src}
                alt={studentPhoto.alt}
                width={480}
                height={270}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            )}
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className={styles.practicePrevious} aria-label="Предыдущий пример" />
      <CarouselNext className={styles.practiceNext} aria-label="Следующий пример" />
      <span className="sr-only" aria-live={showTimeline && allowsMotion ? "off" : "polite"}>
        {examples[activeIndex]?.title}. Слайд {activeIndex + 1} из {examples.length}
      </span>
    </Carousel>
  );

  if (!showTimeline) return carousel;

  return (
    <div className={styles.practiceMedia} data-playing={canAdvance}>
      <div ref={media} className={styles.practiceViewport}>{carousel}</div>
      <div className={styles.practiceProgress} role="group" aria-label="Выбор слайда">
        {examples.map(({ title, animation }, index) => (
          <button
            key={title}
            type="button"
            aria-label={`Слайд ${index + 1}: ${title}`}
            aria-current={index === activeIndex ? "true" : undefined}
            data-completed={index < activeIndex}
            disabled={!api}
            onClick={() => api?.scrollTo(index)}
          >
            <span
              aria-hidden="true"
              style={animation && { animationDuration: `${animation.durationMs}ms` }}
              onAnimationEnd={index === activeIndex ? () => api?.scrollNext() : undefined}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
