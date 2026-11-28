"use client";
import ChildrenMobileMenu from "./ChildrenMobileMenu";
import { childrenCourseNavigation } from "./courses/course-paths";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode, type CSSProperties } from "react";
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
  waitsForFirstPaint = false,
}: {
  children: ReactNode;
  className?: string;
  courseNavigation?: boolean;
  waitsForFirstPaint?: boolean;
}) {
  const width = useSyncExternalStore(subscribe, viewport, serverViewport);
  const isMobile = width < 768;
  const scale = width / (isMobile ? 390 : 1440);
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
      style={{ "--children-desktop-scale": Math.max(1, scale) } as CSSProperties}
    >
      <div className={styles.header}>
        <SiteHeader
          courseAudience={courseNavigation ? "children" : undefined}
          childrenActive
          childrenHref="/children"
          childrenLinks={childrenCourseNavigation}
          applicationHref="#application"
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
      <ResponsiveSiteFooter applicationHref="#application" />
      <ChildrenMobileMenu open={menu} onOpenChange={setMenu} courseNavigation={courseNavigation} />
    </div>
  );
}
