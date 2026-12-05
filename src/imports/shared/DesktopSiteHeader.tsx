"use client";

import { useId, useState } from "react";
import { ADULT_NAV_LINKS, CHILD_COURSE_LINKS, ABOUT_SITE_LINKS } from "../../app/courseNavigation";
import { HeaderContactLinks, TRIAL_APPLICATION_HREF } from "./HeaderContactLinks";
import { CourseSectionNav, type CourseAudience } from "./CourseSectionNav";

function Frame58({ childrenActive, childrenHref, childrenLinks }: { childrenActive?: boolean; childrenHref?: string; childrenLinks?: readonly {label: string; href: string}[] }) {
  const adultsMenuId = useId();
  const [adultsMenuOpen, setAdultsMenuOpen] = useState(false);

  return (
    <div className="bg-white content-stretch flex gap-[16px] items-center p-[32px] relative rounded-[40px] shrink-0 site-main-header__nav">
      <div
        className="site-main-header__nav-group"
        data-adult-dropdown-open={adultsMenuOpen}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setAdultsMenuOpen(false);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && adultsMenuOpen) {
            setAdultsMenuOpen(false);
            event.currentTarget.querySelector("button")?.focus();
          }
        }}
      >
        <a className="h-[17px] relative shrink-0 w-[166px]" data-main-nav="adults" data-name="Text" href="/">
          <p className="absolute font-['Manrope:Regular',sans-serif] font-normal inset-0 leading-[30px] text-[24px] text-black whitespace-nowrap">для взрослых</p>
        </a>
        <button
          aria-controls={adultsMenuId}
          aria-expanded={adultsMenuOpen}
          aria-haspopup="menu"
          aria-label="Показать направления для взрослых"
          className="site-main-header__adult-toggle"
          onClick={() => setAdultsMenuOpen((open) => !open)}
          type="button"
        >
          <span aria-hidden="true" className="site-main-header__nav-arrow" />
        </button>
        <div aria-label="Направления для взрослых" className="site-main-header__dropdown" id={adultsMenuId} role="menu">
          {ADULT_NAV_LINKS.map(({ label, href }) => (
            <a href={href} key={href} role="menuitem">{label}</a>
          ))}
        </div>
      </div>
      <div className="site-main-header__nav-group">
        <a aria-current={childrenActive ? "location" : undefined} aria-haspopup="menu" className="h-[17px] relative shrink-0 w-[126px]" data-main-nav="children" data-name="Text" href={childrenHref || "/children"}>
        <p className="absolute font-['Manrope:Regular',sans-serif] font-normal inset-0 leading-[30px] text-[24px] text-black whitespace-nowrap">для детей</p>
          <span aria-hidden="true" className="site-main-header__nav-arrow" />
        </a>
        <div aria-label="Направления для детей" className="site-main-header__dropdown site-main-header__dropdown--children" role="menu">
          {(childrenLinks || CHILD_COURSE_LINKS).map(({ label, href }) => (
            <a href={href} key={label} role="menuitem">{label}</a>
          ))}
        </div>
      </div>
      <a className="relative shrink-0" data-main-nav="tariffs" data-name="Text" href="/tariffs">
        <p className="font-['Manrope:Regular',sans-serif] font-normal leading-[30px] text-[24px] text-black whitespace-nowrap">выгода</p>
      </a>
      <div className="site-main-header__nav-group">
        <a aria-haspopup="menu" className="h-[17px] relative shrink-0 w-[72px]" data-main-nav="about" data-name="Text" href="/about">
          <p className="absolute font-['Manrope:Regular',sans-serif] font-normal inset-0 leading-[30px] text-[24px] text-black whitespace-nowrap">о нас</p>
          <span aria-hidden="true" className="site-main-header__nav-arrow" />
        </a>
        <div aria-label="Информация об ИННОПРОГ" className="site-main-header__dropdown site-main-header__dropdown--about" role="menu">
          {ABOUT_SITE_LINKS.map(({ label, href }) => <a href={href} key={href} role="menuitem">{label}</a>)}
        </div>
      </div>
    </div>
  );
}

export function MainScreenDesktopHeader({
  logoHref = "/",
  childrenActive,
  childrenHref,
  childrenLinks,
  applicationHref,
  courseAudience,
}: {
  logoHref?: string;
  childrenActive?: boolean;
  childrenHref?: string;
  childrenLinks?: readonly { label: string; href: string }[];
  applicationHref?: string;
  courseAudience?: CourseAudience;
} = {}) {
  return (
    <div className="absolute content-stretch flex items-center justify-between rounded-[40px] site-main-header site-main-header--desktop top-[24px] w-[1280px]">
      <a aria-label="На главную" className="site-main-header__logo-button" data-site-home={logoHref === "/" ? "" : undefined} href={logoHref}>
        <img
          className="site-main-header__brand-logo"
          src="/logo-innoprog.svg"
          width={1028}
          height={247}
          alt=""
        />
      </a>
      {courseAudience ? (
        <CourseSectionNav audience={courseAudience} />
      ) : (
        <Frame58 childrenActive={childrenActive} childrenHref={childrenHref} childrenLinks={childrenLinks} />
      )}
      <div className="site-main-header__actions">
        <HeaderContactLinks variant="desktop" />
        <a
          className="site-main-header__cta bg-[#464a6a] h-full relative rounded-[40px] shrink-0"
          data-application-open={applicationHref ? undefined : ""}
          data-site-trial={applicationHref ? undefined : ""}
          aria-haspopup={applicationHref ? undefined : "dialog"}
          data-name="кнопки пд"
          href={applicationHref ?? (courseAudience === "adult" ? `${TRIAL_APPLICATION_HREF}?entry=header-trial` : TRIAL_APPLICATION_HREF)}
        >
          <div className="flex flex-row items-center justify-center size-full">
            <div className="site-main-header__cta-content content-stretch flex items-center justify-center px-[24px] py-[16px] relative size-full">
              <p className="font-['Manrope:Medium',sans-serif] font-medium leading-[35px] relative shrink-0 text-[24px] text-white whitespace-nowrap">{applicationHref ? "подобрать курс" : "бесплатное занятие"}</p>
            </div>
          </div>
        </a>
      </div>
    </div>
  );
}
