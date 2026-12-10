import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TypeTab } from "@/components/feed/cards/parts";
import { renderWithIntl as render } from "../utils/render";

describe("TypeTab", () => {
  it("always wears its type ink", () => {
    render(<TypeTab type="tutorial" />);
    expect(screen.getByText("Tutorial")).toHaveClass("bg-orange-400");
  });

  it("inset is a ringed chip; flush hangs from the corner", () => {
    render(<TypeTab type="project" inset />);
    expect(screen.getByText("Projeto")).toHaveClass("ring-dark", "rounded-xs");
    render(<TypeTab type="article" />);
    expect(screen.getByText("Artigo")).toHaveClass(
      "border-r",
      "border-b",
      "rounded-br-[0.375rem]",
    );
  });
});
