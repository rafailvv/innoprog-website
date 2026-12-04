import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { TrialApplicationTrigger } from "./TrialApplicationTrigger";

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname }));
vi.mock("../children/school/ChildrenApplicationDialog", () => ({
  default: () => <div role="dialog" aria-label="Детская заявка" />,
}));
vi.mock("./TrialApplicationDialog", () => ({
  default: () => <div role="dialog" aria-label="Взрослая заявка" />,
}));

afterEach(cleanup);

it("discards the open children dialog when the confirmation route replaces the course", async () => {
  const coursePath = "/children/courses/python";
  usePathname.mockReturnValue(coursePath);
  const view = () => (
    <>
      <button data-site-trial>Записаться</button>
      <TrialApplicationTrigger />
    </>
  );
  const { rerender } = render(view());
  fireEvent.click(screen.getByRole("button", { name: "Записаться" }));
  await screen.findByRole("dialog", { name: "Детская заявка" });

  usePathname.mockReturnValue("/thanks/children-python/hero-trial");
  rerender(view());
  expect(screen.queryByRole("dialog")).toBeNull();

  // Returning to the original page must not reopen its previous dialog.
  usePathname.mockReturnValue(coursePath);
  rerender(view());
  expect(screen.queryByRole("dialog")).toBeNull();
});
