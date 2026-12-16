import { useEffect, useId, useRef, useState, type MouseEventHandler } from "react";
import { usePathname } from "next/navigation";
import { childrenCourseLinks } from "../../app/children/courses/course-paths";
import { coursePath, courses } from "../../app/free-courses/catalog";
import { ADULT_COURSE_LINKS, FREE_COURSES_LINK } from "../../app/courseNavigation";

export type CourseAudience = "adult" | "children" | "free";

const courseLinks = {
  free: [
    { href: "#project", label: "проект" },
    { href: "#training", label: "обучение" },
    { href: "#program", label: "программа" },
    { href: "#faq", label: "вопросы" },
  ],
  adult: [
    { href: "#course-section-program", label: "программа" },
    { href: "#course-section-projects", label: "проекты" },
    { href: "#course-section-price", label: "стоимость" },
    { href: "#course-section-reviews", label: "отзывы" },
    { href: "#course-section-faq", label: "вопросы" },
  ],
  children: [
    { href: "#course-section-skills", label: "чему научится" },
    { href: "#course-section-format", label: "о нас" },
    { href: "#program", label: "программа" },
    { href: "#course-section-price", label: "стоимость" },
  ],
} as const;

export function useCourseSectionAlignment(audience?: CourseAudience, mobile = false) {
  const links = audience ? courseLinks[audience] : undefined;

  useEffect(() => {
    if (!links || window.matchMedia("(max-width: 767px)").matches !== mobile) return;

    const alignCurrentSection = () => {
      const hash = window.location.hash;
      if (!links.some(({ href }) => href === hash)) return;

      const target = document.getElementById(hash.slice(1));
      const content = target?.closest("main");
      if (!target || !content) return;

      // The responsive layout can still resize after the browser jumps to the anchor.
      const observer = new ResizeObserver(() => target.scrollIntoView({ block: "start" }));
      observer.observe(content);

      const interaction = new AbortController();
      const stop = () => {
        interaction.abort();
        observer.disconnect();
        window.clearTimeout(timeout);
      };
      const timeout = window.setTimeout(stop, 2000);
      for (const event of ["pointerdown", "touchstart", "wheel", "keydown"]) {
        window.addEventListener(event, stop, { passive: true, signal: interaction.signal });
      }
      return stop;
    };

    let stop = alignCurrentSection();
    const handleHashChange = () => {
      stop?.();
      stop = alignCurrentSection();
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => {
      stop?.();
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [links, mobile]);
}

export function CourseSectionLinks({
  audience,
  onClick,
}: {
  audience: CourseAudience;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return courseLinks[audience].map(({ href, label }) => (
    <a href={href} key={href} onClick={onClick}>{label}</a>
  ));
}

export function CourseSectionNav({ audience }: { audience: CourseAudience }) {
  useCourseSectionAlignment(audience);
  return (
    <nav aria-label="Разделы курса" className="site-course-section-nav" data-audience={audience}>
      <DesktopCourseMenu audience={audience} />
      <CourseSectionLinks audience={audience} />
    </nav>
  );
}

function CourseMenuLinks({ audience, open = true, onClick }: { audience: CourseAudience; open?: boolean; onClick?: MouseEventHandler<HTMLAnchorElement> }) {
  const path = usePathname();
  const links = audience === "free"
    ? [
        ...courses.map(({ slug, title }) => ({ href: coursePath(slug), label: title })).filter(link => link.href !== path),
        { href: FREE_COURSES_LINK.href, label: "Все бесплатные курсы" },
      ]
    : audience === "children" ? childrenCourseLinks : ADULT_COURSE_LINKS;

  return links.map(({ label, href }) => (
    <a key={href} href={href} aria-current={path === href ? "page" : undefined} tabIndex={open ? undefined : -1} onClick={onClick}>
      {label}
    </a>
  ));
}

function DesktopCourseMenu({ audience }: { audience: CourseAudience }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const toggle = useRef<HTMLButtonElement>(null);

  return (
    <div
      className="site-course-section-nav__courses"
      onPointerEnter={(event) => {
        if (audience !== "free" && event.pointerType === "mouse") setOpen(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setOpen(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={(event) => setOpen((current) => (audience !== "free" && event.detail > 0) || !current)}
      >
        {audience === "free" ? "бесплатные курсы" : "курсы"} <span aria-hidden="true" className="site-main-header__nav-arrow" />
      </button>
      <div id={menuId} className="site-main-header__dropdown site-main-header__dropdown--children" role="group" aria-label={audience === "free" ? FREE_COURSES_LINK.label : audience === "children" ? "Детские курсы" : "Курсы для взрослых"} hidden={!open}>
        <CourseMenuLinks audience={audience} open={open} />
      </div>
    </div>
  );
}

export function MobileCourseMenu({ audience, menuOpen, onNavigate }: { audience: CourseAudience; menuOpen: boolean; onNavigate: () => void }) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  useEffect(() => {
    if (!menuOpen) setOpen(false);
  }, [menuOpen]);

  return (
    <div className="site-mobile-menu__nav-group">
      <div className="site-mobile-menu__nav-row">
        {audience === "free" ? (
          <button type="button" aria-controls={menuId} aria-expanded={open} onClick={() => setOpen(!open)}>бесплатные курсы</button>
        ) : <a href={audience === "children" ? "/children#professions" : "/#courses"} onClick={onNavigate}>курсы</a>}
        <button type="button" className="site-mobile-menu__expand" aria-label="Показать курсы" aria-controls={menuId} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span aria-hidden="true" />
        </button>
      </div>
      <div className="site-mobile-menu__submenu" id={menuId} data-open={open} aria-hidden={!open}>
        <CourseMenuLinks audience={audience} open={open} onClick={onNavigate} />
      </div>
    </div>
  );
}
