import { describe, expect, it } from "vitest";
import { applyTemplateToDocument } from "@/lib/apply-design-template";
import {
  createDocumentDesignStore,
  defaultDocumentDesign,
  selectDesignState,
} from "@/store/create-document-design-store";
import type { DesignTemplate } from "@/store/useDesignTemplatesStore";

const template: DesignTemplate = {
  id: "t1",
  name: "Sépia",
  snapshot: {
    ...defaultDocumentDesign,
    typography: "mono",
    paperStyle: { ...defaultDocumentDesign.paperStyle, bg: "#f4ecd8" },
    paperTexture: { ...defaultDocumentDesign.paperTexture, type: "grid" },
  },
  createdAt: "2026-12-09",
  updatedAt: "2026-12-09",
  accentColor: "#000",
};

describe("applyTemplateToDocument", () => {
  it("applies the paper unless the document uses plain paper (contracts)", () => {
    const doc = createDocumentDesignStore();
    applyTemplateToDocument(doc, template);
    expect(selectDesignState(doc.getState()).paperTexture.type).toBe("grid");

    const contract = createDocumentDesignStore();
    applyTemplateToDocument(contract, template, { plainPaper: true });
    const state = selectDesignState(contract.getState());
    expect(state.typography).toBe("mono");
    expect(state.paperTexture).toEqual(defaultDocumentDesign.paperTexture);
    expect(state.paperStyle).toEqual(defaultDocumentDesign.paperStyle);
  });
});
