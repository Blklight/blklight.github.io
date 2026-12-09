import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ImageFilterDefs } from "@/components/image-filters/image-filter-defs";
import {
  COVER_FILTERS,
  cardFilter,
  coverFilterValue,
  filterUrl,
  IMAGE_FILTERS,
  isCoverFilter,
} from "@/components/image-filters/presets";
import enUs from "@/i18n/messages/en-us.json";
import es419 from "@/i18n/messages/es-419.json";
import ptBr from "@/i18n/messages/pt-br.json";

describe("image filter presets", () => {
  it("has unique ids", () => {
    const ids = IMAGE_FILTERS.map((filter) => filter.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("only offers presets that exist", () => {
    const ids = new Set(IMAGE_FILTERS.map((filter) => filter.id));
    for (const id of COVER_FILTERS) {
      expect(ids.has(id), id).toBe(true);
    }
  });

  it("names every offered preset in every locale", () => {
    for (const messages of [ptBr, enUs, es419]) {
      const labels: Record<string, string> = messages.imageFilters;
      for (const id of COVER_FILTERS) {
        expect(labels[id], id).toBeTruthy();
      }
    }
  });

  it("keeps every table value in 0..1 with matching stop counts", () => {
    for (const filter of IMAGE_FILTERS) {
      const tables = [filter.r, filter.g, filter.b].map((table) =>
        table.split(/\s+/).map(Number),
      );
      expect(new Set(tables.map((t) => t.length)).size, filter.id).toBe(1);
      for (const value of tables.flat()) {
        expect(value >= 0 && value <= 1, filter.id).toBe(true);
      }
    }
  });

  it("renders one filter per preset, reachable through filterUrl", () => {
    const { container } = render(<ImageFilterDefs />);
    expect(container.querySelectorAll("filter")).toHaveLength(
      IMAGE_FILTERS.length,
    );
    const id = filterUrl("duo-brand").slice(4, -1);
    expect(container.querySelector(id)).not.toBeNull();
  });

  it("maps a saved cover filter to CSS", () => {
    expect(coverFilterValue("none")).toBe("none");
    expect(coverFilterValue("sepia")).toBe("sepia(100%)");
    expect(coverFilterValue("riso")).toBe(filterUrl("riso"));
    expect(coverFilterValue("duo-tutorial")).toBe("none");
    expect(coverFilterValue("bogus")).toBe("none");
    expect(isCoverFilter("riso")).toBe(true);
    expect(isCoverFilter("duo-tutorial")).toBe(false);
  });

  it("falls back to the card duotone without an author filter", () => {
    expect(cardFilter({ filter: "riso" }, "duo-ceu")).toBe(filterUrl("riso"));
    expect(cardFilter({ filter: "none" }, "duo-ceu")).toBe(
      filterUrl("duo-ceu"),
    );
    expect(cardFilter(null, "duo-ceu")).toBe(filterUrl("duo-ceu"));
  });
});
