import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import Photo from "./Photo";

afterEach(cleanup);

it("reserves the image and drops the preview on load, source change or failure", () => {
  const view = (src: string) => <Photo src={src} width={380} height={320} alt="Преподаватель" />;
  const { rerender } = render(view("/_next/static/media/polina-karaeva.12345678.webp"));
  const image = screen.getByRole("img") as HTMLImageElement;
  expect(image.style.backgroundImage).toContain("data:image/webp");
  Object.defineProperty(image, "naturalWidth", { value: 380 });
  fireEvent.load(image);
  expect(image.style.backgroundImage).toBe("");
  expect([image.width, image.height]).toEqual([380, 320]);
  rerender(view("/children/school/grigory.webp"));
  expect(image.style.backgroundImage).toContain("data:image/webp");
  fireEvent.error(image);
  expect(image.style.backgroundImage).toBe("");
});
