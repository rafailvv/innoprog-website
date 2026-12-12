import { act, cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ArticleContents } from "./ArticleContents";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("tracks the reading position in both directions without changing the URL", () => {
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("innerHeight", 800);
  const frames = new Map<number, FrameRequestCallback>();
  vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => { frames.set(1, fn); return 1; });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
  const entries = [{ id: "one", title: "Сначала" }, { id: "two", title: "Затем" }];
  const url = location.href;
  let scroll = 0;
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return new DOMRect(0, (this.id === "one" ? 300 : 900) - scroll, 500, 600);
  });
  const view = render(<>
    <ArticleContents entries={entries} />
    {entries.map(({ id }) => <section key={id} id={id} style={{ scrollMarginTop: 120 }} />)}
  </>);
  const current = () => view.queryByRole("link", { current: "location" })?.getAttribute("href");
  expect(current()).toBeUndefined();
  for (const [position, id] of [[200, "#one"], [780, "#two"], [300, "#one"]] as const) {
    scroll = position;
    act(() => {
      window.dispatchEvent(new Event("scroll"));
      frames.get(1)?.(0);
      frames.clear();
    });
    expect(current()).toBe(id);
  }
  expect(location.href).toBe(url);
});
