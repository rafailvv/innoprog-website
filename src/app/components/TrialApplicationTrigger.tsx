"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const TrialApplicationDialog = dynamic(() => import("./TrialApplicationDialog"), { ssr: false });

export function TrialApplicationTrigger() {
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-site-trial]") : null;
      if (!target) return;

      event.preventDefault();
      setTrigger(target);
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  return trigger ? <TrialApplicationDialog trigger={trigger} onClose={() => setTrigger(null)} /> : null;
}
