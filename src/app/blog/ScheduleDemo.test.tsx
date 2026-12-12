import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ScheduleDemo } from "./ScheduleDemo";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it("filters the embedded schedule without navigating or persisting the demo selection", () => {
  const setItem = vi.fn();
  vi.stubGlobal("localStorage", { setItem });
  const view = render(<ScheduleDemo />);
  const url = location.href;
  for (const [name, rows] of [
    ["Понедельник", ["10:00 Основы дизайна", "12:30 Практика"]],
    ["Вторник", ["11:00 Работа над макетом"]],
    ["Среда", []],
    ["Понедельник", ["10:00 Основы дизайна", "12:30 Практика"]],
  ] as const) {
    const button = view.getByRole("button", { name });
    fireEvent.click(button);
    expect(view.getByRole("button", { pressed: true })).toBe(button);
    expect(view.queryAllByRole("listitem").map(item => item.textContent)).toEqual(rows);
    expect(Boolean(view.queryByText("На среду занятий нет"))).toBe(!rows.length);
  }
  expect(location.href).toBe(url);
  expect(setItem).not.toHaveBeenCalled();
});
