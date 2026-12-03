"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { trackContactClick, trackCourseApplicationClick, trackScopedPageView } from "../analytics";
import { courseApplicationClick } from "../courseApplicationClicks";
import { clearInlineLeadEntry, rememberInlineLeadEntry } from "../leadEntrySelection";

export function ConversionTracking() {
  const pathname = usePathname();
  const previousPath = useRef<string>(undefined);

  useEffect(() => {
    if (!pathname || pathname === previousPath.current) return;
    if (previousPath.current) clearInlineLeadEntry();
    trackScopedPageView(pathname, previousPath.current);
    previousPath.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      if (!event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        rememberInlineLeadEntry(event.target, window.location.pathname);
      }
      const goal = courseApplicationClick(event.target);
      if (goal) trackCourseApplicationClick(goal);
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (link) trackContactClick(link.href);
    };
    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);
  return null;
}
