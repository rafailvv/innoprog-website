"use client";

import { previewPrefix } from "../preview";
import { useRef, useState } from "react";
import { ArrowRight, Check, RotateCcw, X } from "lucide-react";
import type { Task } from "./practiceData";
import NearViewportImage from "./NearViewportImage";
import styles from "./Discovery.module.css";

export function Practice({ task, variant, compact = false }: {
  task: Task;
  variant: "adult" | "child" | "article";
  compact?: boolean;
}) {
  const [picked, setPicked] = useState<number>();
  const [step, setStep] = useState(0);
  const prompt = useRef<HTMLParagraphElement>(null);
  const question = task.questions[step];
  const last = step === task.questions.length - 1;
  const answered = picked !== undefined;

  function showQuestion(next: number) {
    setPicked(undefined);
    setStep(next);
    requestAnimationFrame(() => {
      prompt.current?.focus({ preventScroll: true });
      prompt.current?.scrollIntoView?.({ block: "nearest", behavior: "instant" });
    });
  }

  return (
    <section className={styles.practice} data-practice="" data-article={variant === "article" || undefined} data-compact={compact || undefined} data-adult={variant === "adult" || undefined} aria-label="Попробуйте решить задачу">
      <div className={styles.scene}>
        <span>Задача на минуту</span>
        <h2>{task.title}</h2>
        <NearViewportImage showWithoutJavaScript decoding="async" alt="" src={`${previewPrefix}/practice/${question.icon}.webp`} />
      </div>
      <div className={styles.exercise}>
        <div className={styles.progress}>
          Вопрос {step + 1} из {task.questions.length}
          <span aria-hidden="true">
            {task.questions.map((item, index) => <i key={item.prompt} data-active={index <= step} />)}
          </span>
        </div>
        <p ref={prompt} tabIndex={-1}>{question.prompt}</p>
        <div className={styles.choices}>
          {question.choices.map((choice, index) => {
            const correct = index === question.correct;
            const show = answered && (correct || picked === index);
            return <button type="button" key={choice} aria-pressed={picked === index} data-result={show ? (correct ? "right" : "wrong") : undefined}
              aria-disabled={answered} onClick={() => { if (!answered) setPicked(index); }}>
              <span aria-hidden="true">{show ? (correct ? <Check /> : <X />) : "АБВ"[index]}</span>{choice}
            </button>;
          })}
        </div>
        <div aria-live="polite">
          {answered && <div className={styles.solution}>
            <strong>{picked === question.correct ? "Верно!" : "Разберём решение"}</strong> {question.explanation}
            <div className={styles.practiceActions}>
              <button type="button" onClick={() => showQuestion(last ? 0 : step)}>
                <RotateCcw aria-hidden="true" size={17} /> Ещё раз
              </button>
              {!last && <button className={styles.next} type="button" onClick={() => showQuestion(step + 1)}>
                Дальше <ArrowRight aria-hidden="true" size={18} />
              </button>}
              {last && <span>Все вопросы пройдены</span>}
            </div>
          </div>}
        </div>
      </div>
    </section>
  );
}

export function ComparePractice({ python, frontend }: { python: Task; frontend: Task }) {
  const [course, setCourse] = useState<"python" | "frontend">("python");
  return <section className={styles.compare} aria-label="Попробуйте оба направления">
    <h2>Какая задача вам ближе?</h2>
    <div role="group" aria-label="Направление">
      <button type="button" aria-pressed={course === "python"} onClick={() => setCourse("python")}>Python</button>
      <button type="button" aria-pressed={course === "frontend"} onClick={() => setCourse("frontend")}>Frontend</button>
    </div>
    <Practice variant="article" task={course === "python" ? python : frontend} key={course} />
    <a href={course === "python" ? "/python-course" : "/frontend-developer-course"}>Посмотреть программу {course === "python" ? "Python" : "Frontend"} ↗</a>
  </section>;
}
