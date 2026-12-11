"use client";

import { trackCourseApplicationClick } from "../../analytics";
import { CircleCheck, CircleX } from "lucide-react";
import { useState } from "react";
import type { Exercise } from "./content";
import styles from "./landing.module.css";

export function Practice({ exercise }: { exercise: Exercise }) {
  const [selected, select] = useState<number>();
  const { question, answers, correct, explanation } = exercise;
  const isCorrect = selected === correct;
  const StatusIcon = isCorrect ? CircleCheck : CircleX;
  return (
    <fieldset className={styles.practice}>
      <legend>{question}</legend>
      {answers.map((answer, i) => (
        <label key={answer}>
          <input type="radio" name="answer" checked={selected === i} onChange={() => {
            if (selected === undefined) trackCourseApplicationClick("free_practice_answer");
            select(i);
          }} />
          {answer}
        </label>
      ))}
      <div role="status">
        {selected !== undefined && (
          <p>
            <strong className={isCorrect ? styles.correct : styles.incorrect}>
              <StatusIcon size={22} aria-hidden="true" />
              {isCorrect ? "Верно!" : "Неверно!"}
            </strong>
            {explanation}
          </p>
        )}
      </div>
    </fieldset>
  );
}
