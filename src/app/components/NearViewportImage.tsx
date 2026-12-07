"use client";

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from "react";

import styles from "./DeferredMedia.module.css";

type Props = ComponentPropsWithoutRef<"img"> & {
  avifSrcSet?: string;
  showWithoutJavaScript?: boolean;
};

export default function NearViewportImage({ src, srcSet, avifSrcSet, showWithoutJavaScript = false, ...props }: Props) {
  const image = useRef<HTMLImageElement>(null);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    const element = image.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setNearViewport(true);
      observer.disconnect();
    }, { rootMargin: "220px 0px" });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const deferredAttribute = showWithoutJavaScript ? "" : undefined;
  const imageElement = (
    <img
      {...props}
      ref={image}
      data-deferred-media={avifSrcSet ? undefined : deferredAttribute}
      srcSet={nearViewport ? srcSet : undefined}
      src={nearViewport ? src : undefined}
    />
  );
  const avif = avifSrcSet && <source type="image/avif" srcSet={avifSrcSet} sizes={props.sizes} />;
  const media = avif ? (
    <picture data-deferred-media={deferredAttribute}>
      {nearViewport && avif}
      {imageElement}
    </picture>
  ) : imageElement;

  if (!showWithoutJavaScript) return media;

  const fallback = <img {...props} srcSet={srcSet} src={src} loading="lazy" />;
  return (
    <>
      {media}
      <noscript className={styles.fallback}>
        {avif ? <picture>{avif}{fallback}</picture> : fallback}
      </noscript>
    </>
  );
}
