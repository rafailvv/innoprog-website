"use client";

import { getLandingScale } from "../landingScale";
import ChildrenMobileMenu from "./ChildrenMobileMenu";
import { childrenCourseLinks } from "./courses/course-paths";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { SiteHeader } from "../components/ResponsiveSiteHeader";
import { ResponsiveSiteFooter } from "../components/ResponsiveSiteFooter";
import styles from "./school/school.module.css";
function subscribe(callback: () => void) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}
function viewport() {
  return window.innerWidth;
}
function serverViewport() {
  return 1440;
}
export default function ChildrenShell({
  children,
  className = "",
  courseNavigation = false,
  schoolHeader = false,
  compactHeader = false,
  waitsForFirstPaint = false,
  applicationHref = "#application",
}: {
  children: ReactNode;
  className?: string;
  courseNavigation?: boolean;
  schoolHeader?: boolean;
  compactHeader?: boolean;
  waitsForFirstPaint?: boolean;
  applicationHref?: string;
}) {
  const width = useSyncExternalStore(subscribe, viewport, serverViewport);
  const isMobile = width < 768;
  const scale = getLandingScale(width, isMobile ? 390 : 1440, isMobile);
  const [menu, setMenu] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (waitsForFirstPaint) shellRef.current?.setAttribute("data-course-hydrated", "");
  }, [waitsForFirstPaint]);

  return (
    <div
      ref={shellRef}
      data-paint-scheduled-shell={waitsForFirstPaint ? "" : undefined}
      className={`${styles.page} ${className}`}
    >
      <div className={compactHeader ? `${styles.header} ${styles.compactHeader}` : schoolHeader ? `${styles.header} ${styles.schoolHeader}` : styles.header}>
        <SiteHeader
          courseAudience={courseNavigation ? "children" : undefined}
          childrenActive
          childrenHref="/children"
          childrenLinks={childrenCourseLinks}
          applicationHref={applicationHref}
          mobileApplicationHref={schoolHeader ? applicationHref : undefined}
          renderBoth
          isMobile={isMobile}
          scale={scale}
          mobileMenuOpen={menu}
          onClickCapture={(event) => {
            if (
              (event.target as HTMLElement).closest("[data-mobile-menu-toggle]")
            )
              setMenu(true);
          }}
        />
      </div>
      {children}
      <ResponsiveSiteFooter applicationHref={applicationHref} />
      <ChildrenMobileMenu open={menu} onOpenChange={setMenu} applicationHref={applicationHref} courseNavigation={courseNavigation} />
    </div>
  );
}
