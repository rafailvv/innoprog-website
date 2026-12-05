"use client";

import { useEffect, useState } from "react";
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

export default function CoursePracticeCarousel({ examples, label }: { examples: CourseExample[]; label: string }) {
  const [api, setApi] = useState<CarouselApi>();
  const [activeIndex, setActiveIndex] = useState(0);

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

  return (
    <Carousel
      className={styles.practiceCarousel}
      aria-label={label}
      aria-roledescription="карусель"
      tabIndex={0}
      setApi={setApi}
      onClickCapture={(event) => {
        if (event.detail === 0) event.currentTarget.focus({ preventScroll: true });
      }}
    >
      <CarouselContent className={styles.practiceTrack}>
        {examples.map(({ title, image }, index) => (
          <CarouselItem key={title} aria-label={title} aria-roledescription="слайд" aria-hidden={index !== activeIndex}>
            <picture>
              <source
                type="image/avif"
                srcSet={`${image.src.replace(/\.webp$/, "-v2-640.avif")} 640w, ${image.src.replace(/\.webp$/, "-v2-1200.avif")} 1200w`}
                sizes="(max-width: 899px) calc(100vw - 32px), 45vw"
              />
              <img
                className={styles.practiceImage}
                src={image.src}
                alt={image.alt}
                width={1200}
                height={800}
                loading="lazy"
                decoding="async"
                draggable={false}
              />
            </picture>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className={styles.practicePrevious} aria-label="Предыдущий пример" />
      <CarouselNext className={styles.practiceNext} aria-label="Следующий пример" />
      <span className="sr-only" aria-live="polite">
        {examples[activeIndex]?.title}. Слайд {activeIndex + 1} из {examples.length}
      </span>
    </Carousel>
  );
}
