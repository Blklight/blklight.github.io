import { act, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AsciiArt } from "@/components/ascii/ascii-art";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("draws to the new size when its box changes", () => {
  let resize = () => {};
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  let width = 400;
  // As the browser does: the layers stretch each other, 5px a letter and 10px a line.
  const layers = (el: HTMLElement) =>
    [...(el.parentElement?.children ?? [])].map(
      (layer) => layer.textContent?.split("\n") ?? [],
    );
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(
    () => width,
  );
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(200);
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(
    function (this: HTMLElement) {
      return (
        5 *
        Math.max(
          ...layers(this)
            .flat()
            .map((line) => line.length),
        )
      );
    },
  );
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(
    function (this: HTMLElement) {
      return 10 * Math.max(...layers(this).map((lines) => lines.length));
    },
  );
  const scene = vi.fn(() => ({
    solid: Array(20).fill("#").join("\n"),
    soft: Array(20).fill(".").join("\n"),
  }));
  render(<AsciiArt scene={scene} />);
  act(() => resize());
  expect(scene).toHaveBeenLastCalledWith(80, 20, 0, [0, 0]);
  width = 250;
  act(() => resize());
  expect(scene).toHaveBeenLastCalledWith(50, 20, 0, [0, 0]);
});
