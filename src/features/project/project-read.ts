import type { JSONContent } from "@tiptap/core";
import {
  PLATE_FRAMES,
  PLATE_TONES,
  type PlateBand,
  type PlateFrame,
  type PlateImage,
  PROJECT_STATUSES,
  type ProjectSheet,
} from "@/components/project/project-types";
import {
  type DocumentPart,
  documentParts,
} from "@/features/documents/document-read";

export const GALLERY_LAYOUTS = ["wide", "2", "3", "carousel"] as const;
export type GalleryLayout = (typeof GALLERY_LAYOUTS)[number];

export type ProjectBlock =
  | { kind: "parts"; parts: DocumentPart[] }
  | {
      kind: "gallery";
      images: PlateImage[];
      layout: GalleryLayout;
      ratio: string;
      frame: PlateFrame;
    }
  | { kind: "stats"; items: { value: string; label: string }[] }
  | { kind: "quote"; text: string; cite: string }
  | { kind: "columns"; columns: [ProjectBlock[], ProjectBlock[]] };

export interface ProjectSection {
  band: PlateBand;
  blocks: ProjectBlock[];
}

const str = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const pick = <T extends string>(
  value: unknown,
  options: readonly T[],
  fallback: T,
) => (options.includes(value as T) ? (value as T) : fallback);

/** An image address the reader may load: http(s) or the site's own path. */
export function safeSrc(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const src = value.trim();
  return /^https?:\/\//i.test(src) || /^\/(?!\/)/.test(src) ? src : null;
}

const RATIO = /^\d{1,3}(\.\d{1,2})? \/ \d{1,3}(\.\d{1,2})?$/;

export function plateBand(attrs: JSONContent["attrs"]): PlateBand {
  const a = attrs ?? {};
  return {
    title: str(a.title, 200),
    tone: pick(a.tone, PLATE_TONES, "tinta"),
    imageUrl: safeSrc(a.imageUrl),
    align: pick(a.align, ["left", "center"] as const, "left"),
    size: pick(a.size, ["low", "high"] as const, "low"),
    texture: a.texture !== false,
  };
}

export function plateImages(value: unknown): PlateImage[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 24).flatMap((image) => {
    const src = safeSrc(image?.src);
    if (!src) return [];
    const caption = str(image.caption, 300);
    const url = str(image.url, 200);
    return [
      {
        src,
        alt: str(image.alt, 300),
        ...(caption && { caption }),
        ...(url && { url }),
      },
    ];
  });
}

function blockOf(node: JSONContent): ProjectBlock | null {
  const a = node.attrs ?? {};
  switch (node.type) {
    case "plateGallery":
      return {
        kind: "gallery",
        images: plateImages(a.images),
        layout: pick(a.layout, GALLERY_LAYOUTS, "wide"),
        ratio:
          typeof a.ratio === "string" && RATIO.test(a.ratio)
            ? a.ratio
            : "16 / 10",
        frame: pick(a.frame, PLATE_FRAMES, "none"),
      };
    case "plateStats":
      return {
        kind: "stats",
        items: (Array.isArray(a.items) ? a.items : [])
          .slice(0, 6)
          .map((item) => ({
            value: str(item?.value, 20),
            label: str(item?.label, 80),
          }))
          .filter((item) => item.value),
      };
    case "plateQuote":
      return { kind: "quote", text: str(a.text, 600), cite: str(a.cite, 120) };
    case "plateColumns": {
      const [left, right] = node.content ?? [];
      return {
        kind: "columns",
        columns: [projectBlocks(left?.content), projectBlocks(right?.content)],
      };
    }
    default:
      return null;
  }
}

/** A run of the document's own nodes as reader parts; a project's blocks on their own. */
export function projectBlocks(
  nodes: JSONContent[] | undefined,
): ProjectBlock[] {
  const blocks: ProjectBlock[] = [];
  let run: JSONContent[] = [];
  const flush = () => {
    if (run.length === 0) return;
    const parts = documentParts({ type: "doc", content: run });
    if (parts.length) blocks.push({ kind: "parts", parts });
    run = [];
  };
  for (const node of nodes ?? []) {
    const block = blockOf(node);
    if (block) {
      flush();
      blocks.push(block);
    } else run.push(node);
  }
  flush();
  return blocks;
}

/**
 * The project's document cut at each band: what comes before the first band is its opening, each band opens a
 * section that runs to the next one.
 */
export function projectSections(content: unknown): {
  opening: ProjectBlock[];
  sections: ProjectSection[];
} {
  const nodes =
    content && typeof content === "object"
      ? ((content as JSONContent).content ?? [])
      : [];
  const cuts: { band: PlateBand | null; nodes: JSONContent[] }[] = [
    { band: null, nodes: [] },
  ];
  for (const node of nodes) {
    if (node.type === "plate")
      cuts.push({ band: plateBand(node.attrs), nodes: [] });
    else cuts[cuts.length - 1].nodes.push(node);
  }
  const [opening, ...rest] = cuts;
  return {
    opening: projectBlocks(opening.nodes),
    sections: rest.map((cut) => ({
      band: cut.band as PlateBand,
      blocks: projectBlocks(cut.nodes),
    })),
  };
}

/** The fact sheet as stored, kept to the fields and sizes the API takes. */
export function projectSheet(value: unknown): ProjectSheet {
  if (!value || typeof value !== "object") return {};
  const v = value as Record<string, unknown>;
  const sheet: ProjectSheet = {};
  for (const key of ["role", "year", "client"] as const) {
    const text = str(v[key], 80);
    if (text) sheet[key] = text;
  }
  if (Array.isArray(v.tools)) {
    const tools = v.tools
      .map((t) => str(t, 40))
      .filter(Boolean)
      .slice(0, 12);
    if (tools.length) sheet.tools = tools;
  }
  if (PROJECT_STATUSES.includes(v.status as ProjectSheet["status"] & string))
    sheet.status = v.status as ProjectSheet["status"];
  if (Array.isArray(v.links)) {
    const links = v.links.slice(0, 6).flatMap((link) => {
      const url = safeSrc(link?.url);
      const label = str(link?.label, 60);
      return url?.startsWith("http") && label ? [{ label, url }] : [];
    });
    if (links.length) sheet.links = links;
  }
  return sheet;
}
