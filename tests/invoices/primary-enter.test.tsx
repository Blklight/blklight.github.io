import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { usePrimaryEnter } from "@/features/invoices/components/ui";

function Screen({
  onPrimary,
  disabled = false,
}: {
  onPrimary: () => void;
  disabled?: boolean;
}) {
  usePrimaryEnter();
  return (
    <>
      <input aria-label="Campo" />
      <button
        type="button"
        data-primary
        disabled={disabled}
        onClick={onPrimary}
      >
        Primária
      </button>
    </>
  );
}

describe("Enter triggers the primary action", () => {
  it("clicks the primary when focus is on the page", () => {
    const onPrimary = vi.fn();
    render(<Screen onPrimary={onPrimary} />);
    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onPrimary).toHaveBeenCalledTimes(1);
  });

  it("leaves Enter alone inside a control or when the primary is disabled", () => {
    const onPrimary = vi.fn();
    const { rerender } = render(<Screen onPrimary={onPrimary} />);
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    rerender(<Screen onPrimary={onPrimary} disabled />);
    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(onPrimary).not.toHaveBeenCalled();
  });
});
