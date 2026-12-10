import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TypeTab } from "@/components/feed/cards/parts";
import { renderWithIntl as render } from "../utils/render";

describe("TypeTab", () => {
  it("always wears its type ink", () => {
    render(<TypeTab type="tutorial" />);
    expect(screen.getByText("Tutorial")).toHaveClass("bg-orange-400");
    render(<TypeTab type="project" />);
    expect(screen.getByText("Projeto")).toHaveClass("ring-dark");
  });
});
