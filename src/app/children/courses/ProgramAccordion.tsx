"use client";

import { useId, useState } from "react";
import { ArrowRight } from "lucide-react";
import CourseArrow from "./CourseArrow";
import { CourseProgramTagIcon } from "../../../imports/courseProgramIcons";
import type { ChildrenCourse } from "./course-data";
import styles from "./course.module.css";

function Topics({ topics = [] }: { topics: string[] }) {
  const middle = Math.ceil(topics.length / 2);
  return (
    <div className="site-course-program-topics">
      {[topics.slice(0, middle), topics.slice(middle)].map((column, index) => (
        <ul className="site-course-program-topics-column" key={index}>
          {column.map((topic) => <li key={topic}>{topic}</li>)}
        </ul>
      ))}
    </div>
  );
}

function Tag({ label, icon = label }: { label: string; icon?: string }) {
  return <span className="site-course-program-tag"><CourseProgramTagIcon tag={icon} /><span className="site-course-program-tag-label">{label}</span></span>;
}

export default function ProgramAccordion({ modules, showLessons = false }: { modules: ChildrenCourse["modules"]; showLessons?: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  const id = useId();
  return (
    <div className={`${styles.modules} site-course-program-list`}>
      {modules.map((module, index) => {
        const isOpen = active === index;
        const buttonId = `${id}-toggle-${index}`;
        const panelId = `${id}-panel-${index}`;
        return (
          <div key={module.title} className={`site-course-program-module ${isOpen ? "is-open" : ""}`}>
            <h3 className="site-course-program-heading">
              <button aria-controls={panelId} aria-expanded={isOpen} className="site-course-program-toggle" data-name="программа обучения" id={buttonId} onClick={() => setActive((current) => current === index ? null : index)} type="button">
                <span className="site-course-program-title">{`(${index + 1}) ${module.title}`}</span>
                {showLessons ? (
                  <span className="site-course-program-chevron" aria-hidden="true">
                    <ArrowRight size={34} strokeWidth={1.4} />
                  </span>
                ) : <CourseArrow className="site-course-program-chevron" />}
              </button>
            </h3>
            <div aria-hidden={!isOpen} aria-labelledby={buttonId} className="site-course-program-panel-shell" id={panelId} role="region">
              <div>
              <div className="site-course-program-panel">
                <div className="site-course-program-panel-inner">
                  <div className="site-course-program-tags">
                    <Tag label={`${module.topics.length} ${showLessons ? "урока" : "тем занятий"}`} icon="Индивидуальная траектория" />
                    <Tag label="Практические задания" />
                  </div>
                  <p className="site-course-program-description">{module.description.replace(/\.$/, "")}</p>
                  <Topics topics={module.topics} />
                  <div className="site-course-program-tags"><Tag label="Практика" icon="Практическая работа" /></div>
                  <Topics topics={module.practice} />
                  <div className="site-course-program-tags"><Tag label={showLessons ? "Результат темы" : "Результат модуля"} icon="Поддерживаемые приложения" /></div>
                  <p className="site-course-program-description">{module.outcome.replace(/\.$/, "")}</p>
                </div>
              </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
