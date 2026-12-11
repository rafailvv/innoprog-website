import { act, cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import AiDevelopmentDemo from "./AiDevelopmentDemo";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("keeps the poster until the demo approaches the viewport", () => {
  let intersect: IntersectionObserverCallback;
  const observer = { observe: vi.fn(), disconnect: vi.fn() };
  vi.stubGlobal("IntersectionObserver", vi.fn(function (callback: IntersectionObserverCallback) {
    intersect = callback;
    return observer;
  }));
  const { container } = render(<AiDevelopmentDemo />);
  expect(container.querySelector("img")?.getAttribute("src")).toContain("poster");
  expect(container.querySelector("picture")).toBeNull();
  act(() => intersect([{ isIntersecting: true } as IntersectionObserverEntry], observer as unknown as IntersectionObserver));
  const sources = [...container.querySelectorAll("source")];
  expect(sources.map(source => source.type)).toEqual(["image/avif", "image/webp", "image/gif"]);
  expect(sources.every(source => source.media.includes("prefers-reduced-motion"))).toBe(true);
  expect(observer.disconnect).toHaveBeenCalled();
});
