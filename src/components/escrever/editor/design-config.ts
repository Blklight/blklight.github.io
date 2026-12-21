import { useSyncExternalStore } from "react";
import type { CoverImageSettings } from "@/components/document/cover-image-editor";
import type {
  DocumentFooter,
  DocumentHeader,
  DocumentSignature,
  PaperTexture,
} from "@/components/document/types";
import type { DesignTab } from "@/components/escrever/design/sidebar";
import type { Party } from "@/features/contracts/types";
import {
  type DesignInput,
  defaultDocumentDesign,
  normalizePaperStyle,
} from "@/store/create-document-design-store";
import type { MyDocumentDetail } from "@/types/api.types";

export const PAPER_TABS: DesignTab[] = ["colors", "texture", "grain", "font"];
export const SURFACE_TABS: DesignTab[] = ["colors", "texture", "grain"];
export const PARTS_TABS: DesignTab[] = ["letterhead", "signature"];
// Contracts: plain paper (no colors, texture, grain), no cover, no author signature.
export const CONTRACT_PAPER_TABS: DesignTab[] = ["font"];
export const CONTRACT_PARTS_TABS: DesignTab[] = ["letterhead"];
export const PLAIN_TEXTURE = { type: "none", opacity: 0 } as const;
export const NO_PARTIES: Party[] = [];

// Flush against the paper (45rem wide, 1rem gap), filling the margin up to 22rem.
export const DESIGN_ASIDE =
  "fixed top-28 bottom-28 z-40 w-[clamp(15rem,calc(50vw-24.5rem),22rem)]";

const WIDE_QUERY = "(min-width: 80rem)";

/** xl and up: design panels fit in the margins beside the paper; below, a bottom sheet. */
export function useIsWide() {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(WIDE_QUERY);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(WIDE_QUERY).matches,
    () => true,
  );
}

/** The form values autosave compares, with a fixed shape and key order. */
export function toSaveSnapshot(values: {
  title?: string;
  subtitle?: string;
  content?: unknown;
  projectSheet?: unknown;
}) {
  return {
    title: values.title ?? "",
    subtitle: values.subtitle ?? "",
    content: values.content ?? null,
    projectSheet: values.projectSheet ?? null,
  };
}

/**
 * Convert a MyDocumentDetail (GET /documents/:id) into a DesignInput for the
 * design store. Missing/null fields fall back to the module defaults; the
 * store's loadDesignSnapshot normalizes letterhead styles on the way in.
 */
export function documentToDesign(detail: MyDocumentDetail): DesignInput {
  const style = detail.style;
  const merge = <T>(value: unknown, fallback: T): T =>
    value && typeof value === "object"
      ? ({ ...fallback, ...(value as Partial<T>) } as T)
      : fallback;

  return {
    typography: style?.typography ?? defaultDocumentDesign.typography,
    paperStyle: normalizePaperStyle(style?.paperStyle),
    paperTexture: merge<PaperTexture>(
      style?.paperTexture,
      defaultDocumentDesign.paperTexture,
    ),
    documentHeader: merge<DocumentHeader>(
      style?.documentHeader,
      defaultDocumentDesign.documentHeader,
    ),
    documentFooter: merge<DocumentFooter>(
      style?.documentFooter,
      defaultDocumentDesign.documentFooter,
    ),
    documentSignature: merge<DocumentSignature>(
      style?.documentSignature,
      defaultDocumentDesign.documentSignature,
    ),
    coverImage: detail.coverImageUrl ?? null,
    coverSettings: merge<CoverImageSettings>(
      style?.coverSettings,
      defaultDocumentDesign.coverSettings,
    ),
  };
}
