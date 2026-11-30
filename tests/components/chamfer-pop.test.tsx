import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ChamferPop } from "@/components/ui/chamfer-pop";
import { chamferShadowStyle } from "@/components/ui/chamfer-utils";

describe("chamferShadowStyle", () => {
  it("pulls the edge in by inset and shrinks active legs by inset × (2 − √2)", () => {
    const clip = String(chamferShadowStyle(["tl"], 1).clipPath);
    expect(clip).toContain("calc(var(--c, 16px) - 0.586px)");
    expect(clip.startsWith("polygon(calc(1px + max(")).toBe(true);
    expect(clip).toContain("calc(100% - 1px - 0px) 1px");
  });
});

describe("ChamferPop", () => {
  it("renders a decorative shadow layer behind the content", () => {
    const { container } = render(
      <ChamferPop variant="static">
        <button type="button">Ok</button>
      </ChamferPop>,
    );
    const shadow = container.querySelector("[data-pop-shadow]");
    expect(shadow).toHaveAttribute("aria-hidden");
    expect(screen.getByRole("button", { name: "Ok" })).toBeInTheDocument();
  });

  it("static variant keeps the face shifted; hover only shifts on hover", () => {
    const { container, rerender } = render(
      <ChamferPop variant="static">x</ChamferPop>,
    );
    const face = () => container.firstElementChild?.lastElementChild;
    expect(face()?.className).toContain(
      "[transform:translate(var(--pop-x),var(--pop-y))]",
    );
    rerender(<ChamferPop>x</ChamferPop>);
    expect(face()?.className).not.toMatch(/(^| )\[transform/);
  });

  it("sets the pop vector from dir and offset", () => {
    const { container } = render(
      <ChamferPop dir="br" offset={3}>
        x
      </ChamferPop>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--pop-x")).toBe("-3px");
    expect(root.style.getPropertyValue("--pop-y")).toBe("-3px");
  });
});
