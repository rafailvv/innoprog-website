"use client";

import { useState } from "react";
import styles from "./blog.module.css";

const days = { mon: "Понедельник", tue: "Вторник", wed: "Среда" };
const lessons = [
  { day: "mon", time: "10:00", title: "Основы дизайна" },
  { day: "mon", time: "12:30", title: "Практика" },
  { day: "tue", time: "11:00", title: "Работа над макетом" },
];

export function ScheduleDemo() {
  const [day, setDay] = useState<keyof typeof days>("mon");
  const matching = lessons.filter(lesson => lesson.day === day);

  return (
    <section className={styles.schedule} aria-labelledby="schedule-title">
      <h2 id="schedule-title">Расписание занятий</h2>
      <div className={styles.days} role="group" aria-label="День недели">
        {(Object.keys(days) as (keyof typeof days)[]).map(key => (
          <button key={key} type="button" data-day={key} aria-pressed={day === key} onClick={() => setDay(key)}>
            {days[key]}
          </button>
        ))}
      </div>
      <div className={styles.lessons} aria-live="polite" aria-atomic="true">
        <h3>{days[day]}</h3>
        {matching.length ? (
          <ul>
            {matching.map(lesson => (
              <li key={lesson.time}><time>{lesson.time}</time> {lesson.title}</li>
            ))}
          </ul>
        ) : <p>На среду занятий нет</p>}
      </div>
    </section>
  );
}
