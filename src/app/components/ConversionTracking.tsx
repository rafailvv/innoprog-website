"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { trackContactClick, trackScopedPageView } from "../analytics";

export function ConversionTracking() {
  const pathname = usePathname();
  const previousPath = useRef<string>(undefined);

  useEffect(() => {
    if (!pathname || pathname === previousPath.current) return;
    trackScopedPageView(pathname, previousPath.current);
    previousPath.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (link) trackContactClick(link.href);
    };
    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);
  return null;
}
