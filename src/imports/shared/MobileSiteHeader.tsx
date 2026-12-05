import { HeaderContactLinks } from "./HeaderContactLinks";

import { useCourseSectionAlignment, type CourseAudience } from "./CourseSectionNav";

function Frame5() {
  return (
    <span className="block h-[16px] relative shrink-0 w-full">
      <span className="block absolute inset-[-6.25%_0_0_0]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 16 17">
          <g>
            <line stroke="var(--stroke-0, white)" strokeLinecap="round" x1="0.5" x2="15.5" y1="0.5" y2="0.5" />
            <line stroke="var(--stroke-0, white)" strokeLinecap="round" x1="0.5" x2="15.5" y1="8.5" y2="8.5" />
            <line stroke="var(--stroke-0, white)" strokeLinecap="round" x1="0.5" x2="15.5" y1="16.5" y2="16.5" />
          </g>
        </svg>
      </span>
    </span>
  );
}

export function MainScreenMobileHeader({
  logoHref = "/",
  menuOpen = false,
  applicationHref,
  courseAudience,
}: {
  logoHref?: string;
  menuOpen?: boolean;
  applicationHref?: string;
  courseAudience?: CourseAudience;
} = {}) {
  useCourseSectionAlignment(courseAudience, true);

  return (
    <div className={`absolute content-stretch flex items-start justify-between site-main-header site-main-header--mobile top-[40px] w-[350px]${courseAudience ? " site-main-header--course-mobile" : ""}`} data-name="хедер М">
      <a aria-label="На главную" className="site-main-header__logo-button" data-site-home={logoHref === "/" ? "" : undefined} href={logoHref}>
        <img
          className="site-main-header__brand-logo"
          src="/logo-innoprog.svg"
          width={1028}
          height={247}
          alt=""
        />
      </a>
      {applicationHref
        ? <a className="site-main-header__mobile-application" href={applicationHref}>подобрать курс</a>
        : <HeaderContactLinks variant="mobile" />}
      <button aria-expanded={menuOpen} aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"} className="bg-[#9c78ff] content-stretch cursor-pointer flex flex-col items-center justify-center p-[12px] relative rounded-[32px] shrink-0" data-mobile-menu-toggle type="button">
        <Frame5 />
      </button>
    </div>
  );
}
