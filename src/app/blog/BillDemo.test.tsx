import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { BillDemo } from "./BillDemo";

afterEach(cleanup);

it("distinguishes dropping a remainder from giving it all to the first person", () => {
  const view = render(<BillDemo />);
  expect(view.getByRole("button", { pressed: true }).textContent).toBe("1000 ₽");
  expect(view.getByText("333 + 333 + 333 = 999 ₽")).toBeTruthy();
  expect(view.getAllByText("334 + 333 + 333 = 1000 ₽")).toHaveLength(2);
  fireEvent.click(view.getByRole("button", { name: "1001 ₽" }));
  expect(view.getByText("335 + 333 + 333 = 1001 ₽")).toBeTruthy();
  expect(view.getByText("334 + 334 + 333 = 1001 ₽")).toBeTruthy();
  fireEvent.click(view.getByRole("button", { name: "900 ₽" }));
  expect(view.getAllByText("300 + 300 + 300 = 900 ₽")).toHaveLength(3);
  expect(view.getByRole("button", { pressed: true }).textContent).toBe("900 ₽");
});
