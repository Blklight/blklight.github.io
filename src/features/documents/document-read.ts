import type { JSONContent } from "@tiptap/core";
import Highlight from "@tiptap/extension-highlight";
import ImageExtension from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import Typography from "@tiptap/extension-typography";
import { generateHTML } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";
import {
  getAccessibleBorderColor,
  getAccessibleTextColor,
  getMutedTextColor,
} from "@/components/document/color-utils";
import { FONT_OPTIONS } from "@/components/document/constants";
import {
  COVER_ALT_MAX,
  COVER_ASPECTS,
  COVER_CREDIT_MAX,
  type CoverLook,
} from "@/components/document/cover-image";
import type {
  DocumentFooter,
  DocumentHeader,
  DocumentSignature,
  PaperColors,
  PaperTexture,
} from "@/components/document/types";
import { normalizeLetterheadStyle } from "@/components/document/types";
import { IMAGE_TEXTURES } from "@/components/image-filters/image-textures";
import { isCoverFilter } from "@/components/image-filters/presets";
import { isPrintTexture } from "@/components/image-filters/print/ids";
import {
  type SignatureAreaAttrs,
  SignatureAreaNode,
  signatureAreaAttrs,
} from "@/features/contracts/signature-area";
import { linkLetterhead } from "@/features/documents/design/blklight-letterhead";
import {
  type Poll,
  PollNode,
  pollAttrs,
  pollReady,
} from "@/features/polls/poll-node";
import { PROJECT_NODES } from "@/features/project/project-nodes";
import { ExercisesNode } from "@/features/tutorial/exercises-node";
import type {
  DocumentFull,
  Typography as TypographyId,
} from "@/types/api.types";
import {
  CodeBlockNode,
  type CodeBlockOptions,
  codeBlockOptions,
} from "./code-block-node";

/**
 * Server-safe (no "use client") helpers for the public read view.
 *
 * These mirror the exact extension set and design-token math used by the
 * editor (`document-editor.tsx` / `use-document-design.ts`) so a document looks
 * the same in the editor and in the public page. The shared pure primitives
 * (`color-utils`, `constants`, `types.normalizeLetterheadStyle`) are imported
 * directly; the pieces that live inside "use client" modules (the zustand
 * store's `normalizePaperStyle` and the cover defaults) cannot cross the RSC
 * boundary, so their read-side equivalents are computed here.
 */

/**
 * TipTap extensions `generateHTML` must recognize to render real document
 * content without losing formatting. Mirrors the editor's `useEditor` config:
 *  - StarterKit (v3 bundles Link): doc, paragraph, text, heading 1-3, bold,
 *    italic, strike, code, codeBlock, blockquote, bulletList, orderedList,
 *    listItem, hardBreak, horizontalRule, link
 *  - Image: image node
 *  - Highlight: highlight mark
 *  - Typography: typography marks
 *  - TextAlign: textAlign attr on heading/paragraph
 * (Placeholder is editor-only and contributes no nodes/marks.)
 */
function readExtensions() {
  return [
    StarterKit.configure({
      heading: { levels: [1, 2, 3, 4, 5, 6] },
      codeBlock: false,
      link: {
        openOnClick: false,
        HTMLAttributes: {
          class:
            "underline underline-offset-4 hover:opacity-80 transition-colors",
        },
      },
    }),
    ImageExtension.configure({
      HTMLAttributes: { class: "max-w-full h-auto" },
    }),
    CodeBlockNode,
    SignatureAreaNode,
    ExercisesNode,
    PollNode,
    ...PROJECT_NODES,
    Highlight.configure({ HTMLAttributes: { class: "doc-mark" } }),
    Typography,
    TextAlign.configure({ types: ["heading", "paragraph"] }),
  ];
}

/** Render TipTap JSON content to an HTML string on the server. */
export function renderDocumentContent(content: unknown): string {
  if (!content || typeof content !== "object") return "";
  try {
    const html = generateHTML(content as JSONContent, readExtensions());
    // generateHTML emits the headings in node order, so ids pair up by position.
    const ids = documentHeadings(content).map((h) => h.id);
    let next = 0;
    return html.replace(/<h([1-3])(?=[\s>])/g, (tag) =>
      next < ids.length ? `${tag} id="${ids[next++]}"` : tag,
    );
  } catch {
    // Malformed content should degrade to empty, not crash the page.
    return "";
  }
}

export type DocumentPart =
  | { kind: "html"; html: string }
  | {
      kind: "code";
      code: string;
      language: string | null;
      options: CodeBlockOptions;
    }
  | ({ kind: "signature" } & SignatureAreaAttrs)
  | { kind: "exercises"; exerciseId: string | null }
  | { kind: "poll"; poll: Poll };

/**
 * The document split for the reader: runs of HTML, and each top-level code
 * block on its own so it can be highlighted on the server. Signature areas and
 * a tutorial's exercise blocks and polls are components too. Heading ids carry
 * on across the HTML runs, as in renderDocumentContent.
 */
export function documentParts(content: unknown): DocumentPart[] {
  if (!content || typeof content !== "object") return [];
  const ids = documentHeadings(content).map((h) => h.id);
  let next = 0;
  const parts: DocumentPart[] = [];
  let run: JSONContent[] = [];
  const flush = () => {
    if (run.length === 0) return;
    try {
      const html = generateHTML(
        { type: "doc", content: run },
        readExtensions(),
      );
      parts.push({
        kind: "html",
        html: html.replace(/<h([1-3])(?=[\s>])/g, (tag) =>
          next < ids.length ? `${tag} id="${ids[next++]}"` : tag,
        ),
      });
    } catch {
      // A malformed run is dropped, not the whole document.
    }
    run = [];
  };
  for (const node of (content as JSONContent).content ?? []) {
    if (node.type === "codeBlock") {
      flush();
      parts.push({
        kind: "code",
        code: nodeText(node),
        language: (node.attrs?.language as string | null | undefined) ?? null,
        options: codeBlockOptions(node.attrs),
      });
    } else if (node.type === "signatureArea") {
      flush();
      parts.push({ kind: "signature", ...signatureAreaAttrs(node.attrs) });
    } else if (node.type === ExercisesNode.name) {
      flush();
      const id = node.attrs?.exerciseId;
      parts.push({
        kind: "exercises",
        exerciseId: typeof id === "string" ? id : null,
      });
    } else if (node.type === PollNode.name) {
      flush();
      const poll = pollAttrs(node.attrs);
      // One of each: votes are counted by the poll's id.
      const repeated = parts.some(
        (part) => part.kind === "poll" && part.poll.id === poll.id,
      );
      if (pollReady(poll) && !repeated) parts.push({ kind: "poll", poll });
    } else {
      run.push(node);
    }
  }
  flush();
  return parts;
}

/**
 * Whether the author put a block of these exercises in the text; without one, a block for all comes after it.
 * An assessment is one thing, handed in at once: only the block for all counts.
 */
export const exercisesPlaced = (
  parts: DocumentPart[],
  {
    exercises,
    isAssessment,
  }: { exercises?: { id: string }[]; isAssessment?: boolean },
) =>
  parts.some(
    (part) =>
      part.kind === "exercises" &&
      (part.exerciseId === null ||
        (!isAssessment && exercises?.some((e) => e.id === part.exerciseId))),
  );

export type ReadCoverSettings = CoverLook;

export interface ReadDesign {
  typography: TypographyId;
  fontClass: string;
  paperColors: PaperColors | null;
  paperTexture: PaperTexture;
  textureStyle: Record<string, string | undefined>;
  header: DocumentHeader;
  footer: DocumentFooter;
  signature: DocumentSignature | null;
  coverImage: string | null;
  cover: ReadCoverSettings;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object"
    ? (value as Record<string, unknown>)
    : {};
}

function asString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === "number" ? value : fallback;
}

export function normalizeCover(raw: unknown): ReadCoverSettings {
  const c = asRecord(raw);
  const filter = c.filter;
  const textures = c.textures;
  return {
    position: typeof c.position === "string" ? c.position : "center",
    borderRadius: asNumber(c.borderRadius, 0),
    height: asNumber(c.height, 280),
    filter: isCoverFilter(filter) ? filter : "none",
    filterHoverBehavior:
      c.filterHoverBehavior === "apply" || c.filterHoverBehavior === "remove"
        ? c.filterHoverBehavior
        : "none",
    textures: IMAGE_TEXTURES.filter(
      (texture) => Array.isArray(textures) && textures.includes(texture),
    ),
    print: isPrintTexture(c.print) ? c.print : "none",
    printOverlay: c.printOverlay !== false,
    zoom: Math.min(3, Math.max(1, asNumber(c.zoom, 1))),
    aspect: COVER_ASPECTS.find((aspect) => aspect === c.aspect) ?? null,
    alt: asString(c.alt)?.slice(0, COVER_ALT_MAX) ?? "",
    credit: asString(c.credit)?.slice(0, COVER_CREDIT_MAX) ?? "",
  };
}

function toHeader(raw: unknown): DocumentHeader {
  const h = asRecord(raw);
  return {
    enabled: h.enabled === true,
    mode: h.mode === "preset" ? "preset" : "custom",
    presetId: asString(h.presetId),
    lines: Array.isArray(h.lines) ? (h.lines as string[]) : [],
    lineFormats: Array.isArray(h.lineFormats)
      ? (h.lineFormats as DocumentHeader["lineFormats"])
      : [],
    style: normalizeLetterheadStyle(h.style),
  };
}

function toFooter(raw: unknown): DocumentFooter {
  const f = asRecord(raw);
  return {
    enabled: f.enabled === true,
    mode: f.mode === "preset" ? "preset" : "custom",
    presetId: asString(f.presetId),
    lines: Array.isArray(f.lines) ? (f.lines as string[]) : [],
    lineFormats: Array.isArray(f.lineFormats)
      ? (f.lineFormats as DocumentFooter["lineFormats"])
      : [],
    style: normalizeLetterheadStyle(f.style),
  };
}

function toSignature(raw: unknown): DocumentSignature | null {
  if (!raw || typeof raw !== "object") return null;
  const s = asRecord(raw);
  return {
    enabled: s.enabled === true,
    label: asString(s.label) ?? "",
    authorName: asString(s.authorName) ?? "",
    authorId: asString(s.authorId) ?? "",
    locationCode: asString(s.locationCode) ?? "",
    organization: asString(s.organization) ?? "",
    showTimestamp: s.showTimestamp !== false,
  };
}

/**
 * Paper colors, font, and texture from the style fields shared by full
 * documents and feed cards. Mirrors the token math in `use-document-design.ts`.
 */
export function derivePaperDesign(style: {
  typography: string;
  paperStyle: unknown;
  paperTexture: unknown;
}) {
  // Paper colors: same field precedence as the store's normalizePaperStyle
  // (bg, with legacy customBg fallback; text, with legacy customText fallback).
  const ps = asRecord(style.paperStyle);
  const bg = asString(ps.bg) ?? asString(ps.customBg);
  const text = asString(ps.text) ?? asString(ps.customText);
  const paperColors: PaperColors | null = bg
    ? {
        bg,
        text: text || getAccessibleTextColor(bg),
        muted: getMutedTextColor(text || getAccessibleTextColor(bg)),
        border: getAccessibleBorderColor(bg),
      }
    : null;

  const typography: TypographyId =
    style.typography === "serif" ||
    style.typography === "mono" ||
    style.typography === "geometric"
      ? style.typography
      : "sans";
  const fontClass =
    FONT_OPTIONS.find((f) => f.id === typography)?.family || "font-sans";

  const pt = asRecord(style.paperTexture);
  const paperTexture: PaperTexture = {
    type: pt.type === "dots" || pt.type === "grid" ? pt.type : "none",
    size: asNumber(pt.size, 24),
    opacity: asNumber(pt.opacity, 0.15),
    color: asString(pt.color),
  };

  // Texture overlay style (mirrors use-document-design.textureStyle).
  let textureStyle: Record<string, string | undefined> = {};
  if (paperTexture.type !== "none") {
    const color = paperTexture.color || paperColors?.text || "currentColor";
    if (paperTexture.type === "dots") {
      textureStyle = {
        backgroundImage: `radial-gradient(circle, ${color} 1px, transparent 1px)`,
        backgroundSize: `${paperTexture.size}px ${paperTexture.size}px`,
      };
    } else {
      textureStyle = {
        backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
        backgroundSize: `${paperTexture.size}px ${paperTexture.size}px`,
      };
    }
  }

  return { typography, fontClass, paperColors, paperTexture, textureStyle };
}

/**
 * Derive the read-view design tokens (paper colors, font, texture, letterhead,
 * signature, cover) from a DocumentFull's style.
 */
/** Header and footer of a saved document, sharing one look (see linkLetterhead). */
export function linkedLetterhead(style: DocumentFull["style"]) {
  return linkLetterhead(
    toHeader(style.documentHeader),
    toFooter(style.documentFooter),
  );
}

export function deriveReadDesign(document: DocumentFull): ReadDesign {
  const style = document.style;
  const { typography, fontClass, paperColors, paperTexture, textureStyle } =
    derivePaperDesign(style);

  return {
    typography,
    fontClass,
    paperColors,
    paperTexture,
    textureStyle,
    ...linkedLetterhead(style),
    signature: toSignature(style.documentSignature),
    coverImage: document.coverImageUrl,
    cover: normalizeCover(style.coverSettings),
  };
}

// Inline text joins as is (marks split words into several text nodes); blocks are spaced.
function nodeText(node: JSONContent): string {
  if (node.text) return node.text;
  return (node.content ?? [])
    .map((child) => child.text ?? ` ${nodeText(child)} `)
    .join("");
}

export function contentWordCount(content: unknown): number {
  if (!content || typeof content !== "object") return 0;
  return nodeText(content as JSONContent)
    .split(/\s+/)
    .filter(Boolean).length;
}

export interface DocumentHeading {
  id: string;
  level: 1 | 2 | 3;
  text: string;
}

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Headings 1-3 in document order, each with a stable, unique anchor id. */
export function documentHeadings(content: unknown): DocumentHeading[] {
  if (!content || typeof content !== "object") return [];
  const headings: DocumentHeading[] = [];
  const used = new Map<string, number>();
  const walk = (node: JSONContent) => {
    if (node.type === "heading") {
      const level = Number(node.attrs?.level);
      if (level === 1 || level === 2 || level === 3) {
        const text = nodeText(node).replace(/\s+/g, " ").trim();
        const base = slugify(text) || `secao-${headings.length + 1}`;
        const seen = used.get(base) ?? 0;
        used.set(base, seen + 1);
        headings.push({
          id: seen ? `${base}-${seen + 1}` : base,
          level,
          text,
        });
      }
      return;
    }
    for (const child of node.content ?? []) walk(child);
  };
  walk(content as JSONContent);
  return headings;
}
