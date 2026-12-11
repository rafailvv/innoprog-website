import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { render, fireEvent, cleanup } from "@testing-library/react";
import { Practice, ComparePractice } from "./Practice";
import { adultTasks, childTasks, articleTasks } from "./practiceData";
import { childrenCourses } from "../children/courses/course-data";
import { courseTariffKeys } from "../../imports/shared/standardCoursePricing";

describe("Course exercises", () => {
  it("covers every course", () => {
    expect(Object.keys(childTasks).sort()).toEqual(childrenCourses.map(course => course.slug).sort());
    expect(Object.keys(adultTasks).sort()).toEqual([...courseTariffKeys].sort());
  });
  it("offers three distinct questions with a single correct choice in every exercise", () => {
    for (const { questions } of [...Object.values(childTasks), ...Object.values(adultTasks), ...Object.values(articleTasks)]) {
      expect(new Set(questions.map(q => q.prompt)).size).toBe(3);
      for (const q of questions) {
        expect(new Set(q.choices).size).toBe(3);
        expect(q.choices[q.correct]).toBeTruthy();
        expect(q.explanation).not.toMatch(/\.$/);
      }
    }
  });

  it("uses a separate prompt and illustration for every step across pages", () => {
    const questions = [...Object.values(childTasks), ...Object.values(adultTasks), ...Object.values(articleTasks)].flatMap(task => task.questions);
    expect(new Set(questions.map(q => q.prompt)).size).toBe(questions.length);
    expect(new Set(questions.map(q => q.icon)).size).toBe(questions.length);
    for (const { icon } of questions) expect(existsSync(`public/practice/${icon}.webp`)).toBe(true);
  });

  it("advances only after answering, then restarts the full exercise", () => {
    const view = render(<Practice variant="child" task={childTasks["neural-networks"]} />);
    const questions = childTasks["neural-networks"].questions;
    questions.forEach((question, index) => {
      expect(view.getByText(question.prompt)).toBeTruthy();
      expect(view.queryByText("Дальше")).toBeNull();
      fireEvent.click(view.getByText(question.choices[question.correct]));
      expect(view.getByText("Верно!")).toBeTruthy();
      fireEvent.click(view.getByText(question.choices[(question.correct + 1) % 3]));
      expect(view.getByText("Верно!")).toBeTruthy();
      if (index < 2) fireEvent.click(view.getByText("Дальше"));
    });
    expect(view.getByText("Все вопросы пройдены")).toBeTruthy();
    fireEvent.click(view.getByText("Ещё раз"));
    expect(view.getByText(questions[0].prompt)).toBeTruthy();
    expect(view.queryByText("Верно!")).toBeNull();
    cleanup();
  });

  it("explains mistakes and supports a second attempt", () => {
    const view = render(<Practice variant="child" task={childTasks["neural-networks"]} />);
    fireEvent.click(view.getByText("На 30 000 ₽"));
    expect(view.getByText("Разберём решение")).toBeTruthy();
    fireEvent.click(view.getByText("Ещё раз"));
    expect(view.queryByText("Разберём решение")).toBeNull();
    fireEvent.click(view.getByText("На 300 000 ₽"));
    expect(view.getByText("Верно!")).toBeTruthy();
    cleanup();
  });
  it("resets the task on direction change", () => {
    const view = render(<ComparePractice python={articleTasks.python} frontend={articleTasks.frontend} />);
    fireEvent.click(view.getByText("text.strip()"));
    fireEvent.click(view.getByText("Frontend"));
    expect(view.queryByText("Верно!")).toBeNull();
    expect(view.getByRole("link").getAttribute("href")).toBe("/frontend-developer-course");
    cleanup();
  });
});
