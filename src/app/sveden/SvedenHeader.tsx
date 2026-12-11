"use client";

import { getLandingScale } from "../landingScale";

import React, { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import { SiteHeader } from "../components/ResponsiveSiteHeader";
import { ADULT_NAV_LINKS, CHILD_COURSE_LINKS, ABOUT_SITE_LINKS, CONTACTS_LINK } from "../courseNavigation";

import { CourseSectionLinks, MobileCourseMenu } from "../../imports/shared/CourseSectionNav";
import { MobileMenuContacts, TRIAL_APPLICATION_HREF } from "../../imports/shared/HeaderContactLinks";

type MenuGroup = "adults" | "children" | "about" | null;

const MOBILE_BREAKPOINT = 768;
const MOBILE_DESIGN_WIDTH = 390;
const DESKTOP_DESIGN_WIDTH = 1440;

function subscribeViewport(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

function getViewportSnapshot() {
  return String(window.innerWidth || document.documentElement.clientWidth);
}

function getServerViewportSnapshot() {
  return String(MOBILE_DESIGN_WIDTH);
}

export function SvedenHeader({ waitsForFirstPaint = false, freeCourse }: { waitsForFirstPaint?: boolean; freeCourse?: boolean } = {}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLElement>(null);
  const [openGroup, setOpenGroup] = useState<MenuGroup>(null);
  const viewportWidth = Number(useSyncExternalStore(
    subscribeViewport,
    getViewportSnapshot,
    getServerViewportSnapshot,
  ));
  const isMobile = viewportWidth < MOBILE_BREAKPOINT;
  const headerScale = getLandingScale(viewportWidth, isMobile ? MOBILE_DESIGN_WIDTH : DESKTOP_DESIGN_WIDTH, isMobile);
  const toggleGroup = (group: Exclude<MenuGroup, null>) => {
    setOpenGroup((current) => (current === group ? null : group));
  };

  useEffect(() => {
    if (!isMobile) setMenuOpen(false);
  }, [isMobile]);

  useEffect(() => {
    if (waitsForFirstPaint) {
      menuRef.current?.closest("[data-paint-scheduled-shell]")?.setAttribute("data-course-hydrated", "");
    }
  }, [waitsForFirstPaint]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
      }
      if (event.key !== "Tab") return;
      const controls = Array.from(menuRef.current?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? [])
        .filter((element) => element.tabIndex >= 0 && element.getClientRects().length > 0);
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      document.querySelector<HTMLButtonElement>(".site-responsive-header--mobile [data-mobile-menu-toggle]")?.focus();
    };
  }, [menuOpen]);

  const handleHeaderClick = (event: MouseEvent<HTMLElement>) => {
    const target = event.target instanceof Element ? event.target : null;

    if (target?.closest("[data-mobile-menu-toggle]")) {
      event.preventDefault();
      setMenuOpen((current) => !current);
      return;
    }

    if (target?.closest("[data-site-home]")) {
      event.preventDefault();
      window.location.assign("/");
      return;
    }
  };

  return (
    <>
      <SiteHeader
        courseAudience={freeCourse ? "free" : undefined}
        isMobile={isMobile}
        mobileMenuOpen={menuOpen}
        onClickCapture={handleHeaderClick}
        renderBoth
        scale={headerScale}
      />

      <nav ref={menuRef} hidden={!menuOpen} aria-label="Мобильное меню" className="site-mobile-menu site-mobile-menu--open sveden-mobile-menu">
          <div className="site-mobile-menu__top">
            <a aria-label="На главную" className="site-mobile-menu__logo" href="/"><img alt="ИННОПРОГ Education" src="/logo-innoprog-on-dark.svg" loading="lazy" /></a>
            <button aria-label="Закрыть меню" className="site-mobile-menu__close" onClick={() => setMenuOpen(false)} type="button"><span aria-hidden="true" /></button>
          </div>
          <div className="site-mobile-menu__links">
            {freeCourse ? (
              <>
                <MobileCourseMenu audience="free" menuOpen={menuOpen} onNavigate={() => setMenuOpen(false)} />
                <CourseSectionLinks audience="free" onClick={() => setMenuOpen(false)} />
              </>
            ) : (
              <>
                <MobileGroup
                  href="/"
                  id="sveden-mobile-adults"
                  label="для взрослых"
                  links={ADULT_NAV_LINKS}
                  open={openGroup === "adults"}
                  onToggle={() => toggleGroup("adults")}
                />
                <MobileGroup
                  href="/children"
                  id="sveden-mobile-children"
                  label="для детей"
                  links={CHILD_COURSE_LINKS}
                  open={openGroup === "children"}
                  onToggle={() => toggleGroup("children")}
                />
                <a href="/reviews">отзывы</a>
                <MobileGroup
                  href="/about"
                  id="sveden-mobile-about"
                  label="о нас"
                  links={ABOUT_SITE_LINKS}
                  open={openGroup === "about"}
                  onToggle={() => toggleGroup("about")}
                />
              </>
            )}
            <a className="site-mobile-menu__contact-nav" href={CONTACTS_LINK.href}>{CONTACTS_LINK.label}</a>
          </div>
          <MobileMenuContacts />
          <a className="site-mobile-menu__cta" href={TRIAL_APPLICATION_HREF} data-site-trial aria-haspopup="dialog" onClick={() => setMenuOpen(false)}>бесплатное занятие</a>
      </nav>
    </>
  );
}

export function SvedenAccessibilityToggle({ className }: { className?: string }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("sveden-accessible") === "true";
    setEnabled(stored);
    document.documentElement.classList.toggle("sveden-accessible", stored);
  }, []);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    document.documentElement.classList.toggle("sveden-accessible", next);
    window.localStorage.setItem("sveden-accessible", String(next));
  };

  return (
    <button aria-pressed={enabled} className={className} itemProp="copy" onClick={toggle} type="button">
      {enabled ? "Обычная версия" : "Версия для слабовидящих"}
    </button>
  );
}

function MobileGroup({
  href,
  id,
  label,
  links,
  onToggle,
  open,
}: {
  href: string;
  id: string;
  label: string;
  links: ReadonlyArray<{ label: string; href: string }>;
  onToggle: () => void;
  open: boolean;
}) {
  return (
    <div className="site-mobile-menu__nav-group">
      <div className="site-mobile-menu__nav-row">
        <a href={href}>{label}</a>
        <button
          aria-controls={id}
          aria-expanded={open}
          aria-label={`Показать разделы: ${label}`}
          className="site-mobile-menu__expand"
          onClick={onToggle}
          type="button"
        ><span aria-hidden="true" /></button>
      </div>
      <div aria-hidden={!open} className="site-mobile-menu__submenu" data-open={open} hidden={!open} id={id}>
        {links.map((link) => <a href={link.href} key={`${id}-${link.href}`}>{link.label}</a>)}
      </div>
    </div>
  );
}
