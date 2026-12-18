import Photo from "../components/Photo";
import type { BlogArticle } from "./types";
import styles from "./blog.module.css";

// Match the main container, grid breakpoints and column gaps in blog.module.css.
const imageSizes = {
  hero: "(max-width: 767px) calc(100vw - 32px), (max-width: 1100px) calc(100vw - 80px), min(45.3vw - 36px, 580px)",
  featured: "(max-width: 767px) calc(100vw - 32px), min(54.55vw - 43.64px, 699px)",
  card: "(max-width: 767px) calc(100vw - 32px), (max-width: 900px) calc(50vw - 49px), (max-width: 1100px) calc(33.34vw - 39px), min(33.34vw - 42px, 411px)",
  diagram:
    "(max-width: 767px) min(100vw - 32px, 660px), (max-width: 1100px) min(100vw - 307px, 660px), 660px",
};

const imageWidths = {
  hero: [420, 600, 768, 960, 1200],
  featured: [420, 600, 768, 960, 1200],
  card: [420, 600, 768],
  diagram: [480, 768, 1200],
};

export function BlogImage({
  image,
  variant,
}: {
  image: BlogArticle["hero"];
  variant: keyof typeof imageSizes;
}) {
  const { src, alt, width, height } = image;
  const hero = variant === "hero";
  const card = variant === "card" || variant === "featured";
  const priority = hero || variant === "featured";
  const child = src === "/children/school/hero-mobile.webp";
  const base = image.variants?.base ?? (child ? "/blog/images/child" : src.replace(/\.webp$/, ""));
  const widths = image.variants?.widths ?? (child ? [420, 598] : imageWidths[variant]);
  const srcSet = widths.map((w) => `${base}-${w}.avif ${w}w`).join(", ");
  const sizes = imageSizes[variant];

  return (
    <>
      {priority && (
        <link
          rel="preload"
          as="image"
          data-first-paint-preload=""
          type="image/avif"
          imageSrcSet={srcSet}
          imageSizes={sizes}
          fetchPriority="high"
        />
      )}
      <picture
        className={card ? styles.cardImage : undefined}
        data-course-first-paint={hero ? "" : undefined}
      >
        <source type="image/avif" srcSet={srcSet} sizes={sizes} />
        <Photo
          src={src}
          width={width}
          height={height}
          alt={card ? "" : alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
        />
      </picture>
    </>
  );
}
