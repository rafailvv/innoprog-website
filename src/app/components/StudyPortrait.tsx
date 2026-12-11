export function StudyPortrait({ person, className }: { person: "adult" | "child"; className?: string }) {
  const base = `/study-${person}-v2`;
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={`${base}-320.avif 320w, ${base}-540.avif 540w`} sizes="(max-width: 767px) 156px, 260px" />
      <img alt="" width={540} height={675} loading="lazy" decoding="async" fetchPriority="low" src={`${base}-540.webp`} />
    </picture>
  );
}
