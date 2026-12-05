export function MobileProjectsHeading({ count, subtitle = "на выбор" }: { count: number; subtitle?: string }) {
  return (
    <div className="site-mobile-projects-heading">
      <h2>{count} <span>проектных работ</span></h2>
      <p>{subtitle}</p>
    </div>
  );
}
