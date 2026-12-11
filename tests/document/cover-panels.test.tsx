import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { parsePosition } from "@/components/document/cover-image";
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
    fireEvent.click(screen.getByRole("button", { name: "Cores riso" }));
    expect(onSettingsChange).toHaveBeenCalledWith(
      expect.objectContaining({ filter: "riso" }),
    );
  });

  it("picks a print texture and where it prints", () => {
    const onSettingsChange = vi.fn();
    renderWithIntl(
      <CoverLookPanel
        coverImage="/cover.jpg"
        settings={{ ...DEFAULT_COVER_SETTINGS, print: "halftone" }}
        onSettingsChange={onSettingsChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Impressão" }));
    expect(screen.getByRole("button", { name: "Meio-tom" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "Gravura" }));
    expect(onSettingsChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ print: "engraving" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Imagem toda" }));
    expect(onSettingsChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ printOverlay: false }),
    );
  });

  it("picks one texture choice, including grain and veil together", () => {
    const onSettingsChange = vi.fn();
    renderWithIntl(
      <CoverLookPanel
        coverImage="/cover.jpg"
        settings={{ ...DEFAULT_COVER_SETTINGS, textures: ["grain"] }}
        onSettingsChange={onSettingsChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Texturas" }));
    expect(screen.getByRole("button", { name: "Grão" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "Grão e véu" }));
    expect(onSettingsChange).toHaveBeenCalledWith(
      expect.objectContaining({ textures: ["grain", "veil"] }),
    );
  });

  it("keeps the hover options visible but off without a filter", () => {
    renderWithIntl(
      <CoverLookPanel
        coverImage="/cover.jpg"
        settings={DEFAULT_COVER_SETTINGS}
        onSettingsChange={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: /Aplicar/ })).toBeDisabled();
  });

  it("reads a focal point in percent or keywords", () => {
    expect(parsePosition("37% 22%")).toEqual({ x: 37, y: 22 });
    expect(parsePosition("top left")).toEqual({ x: 0, y: 0 });
    expect(parsePosition("center right")).toEqual({ x: 100, y: 50 });
  });
});
