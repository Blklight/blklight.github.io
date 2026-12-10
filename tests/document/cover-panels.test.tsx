import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  CoverImageEditor,
  CoverLookPanel,
  DEFAULT_COVER_SETTINGS,
} from "@/components/document/cover-image-editor";
import { renderWithIntl } from "../utils/render";

describe("cover panels", () => {
  it("opens the panels from the gear on the cover", () => {
    const onEdit = vi.fn();
    renderWithIntl(
      <CoverImageEditor
        coverImage="/cover.jpg"
        onCoverChange={() => {}}
        onCoverRemove={() => {}}
        onEdit={onEdit}
        editing
        settings={DEFAULT_COVER_SETTINGS}
        paperColors={null}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Editar capa" }));
    expect(onEdit).toHaveBeenCalledOnce();
  });

  it("picks a filter preset", () => {
    const onSettingsChange = vi.fn();
    renderWithIntl(
      <CoverLookPanel
        coverImage="/cover.jpg"
        settings={DEFAULT_COVER_SETTINGS}
        onSettingsChange={onSettingsChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Riso" }));
    expect(onSettingsChange).toHaveBeenCalledWith(
      expect.objectContaining({ filter: "riso" }),
    );
  });

  it("stacks the grain and veil textures", () => {
    const onSettingsChange = vi.fn();
    renderWithIntl(
      <CoverLookPanel
        coverImage="/cover.jpg"
        settings={{ ...DEFAULT_COVER_SETTINGS, textures: ["grain"] }}
        onSettingsChange={onSettingsChange}
      />,
    );
    expect(screen.getByRole("button", { name: "Grão" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "Véu" }));
    expect(onSettingsChange).toHaveBeenCalledWith(
      expect.objectContaining({ textures: ["grain", "veil"] }),
    );
  });
});
