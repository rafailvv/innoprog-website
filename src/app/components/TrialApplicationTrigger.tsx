"use client";

import { previewPathname } from "../preview";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const TrialApplicationDialog = dynamic(() => import("./TrialApplicationDialog"), { ssr: false });

const ChildrenApplicationDialog = dynamic(() => import("../children/school/ChildrenApplicationDialog"), { ssr: false });

export function TrialApplicationTrigger() {
  const pathname = previewPathname(usePathname());
  return <TrialApplicationForPage key={pathname} pathname={pathname} />;
}

function TrialApplicationForPage({ pathname }: { pathname: string | null }) {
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

  if (!pathname || !trigger) return null;
  const close = () => setTrigger(null);
  if (/^\/children(?:\/|$)/.test(pathname)) {
    const isCourseSelection = trigger.dataset.applicationPurpose === "course-selection";
    const description = !isCourseSelection && pathname.startsWith("/children/courses/")
      ? "Оставьте заявку, и мы свяжемся с вами, чтобы договориться об удобном времени проведения первого бесплатного занятия"
      : undefined;
    return (
      <ChildrenApplicationDialog
        title={isCourseSelection ? "Подобрать курс для ребёнка" : "Запись на бесплатное занятие"}
        description={description}
        course={trigger.dataset.applicationCourse}
        trigger={trigger}
        onClose={close}
        formId="children-site-trial-application"
      />
    );
  }
  return <TrialApplicationDialog trigger={trigger} onClose={close} />;
}
