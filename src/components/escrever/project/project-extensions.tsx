"use client";

import { mergeAttributes } from "@tiptap/core";
import type { Editor } from "@tiptap/react";
import { ReactNodeViewRenderer } from "@tiptap/react";
import {
  BarChart3,
  Columns2,
  GalleryHorizontal,
  MessageSquareQuote,
  PanelTop,
} from "lucide-react";
import type { Block, BlockGroup } from "@/components/escrever/editor-blocks";
import { INSERT_GROUPS } from "@/components/escrever/editor-blocks";
import {
  PlateColumnNode,
  PlateColumnsNode,
  PlateGalleryNode,
  PlateNode,
  PlateQuoteNode,
  PlateStatsNode,
} from "@/features/project/project-nodes";
import { GalleryView } from "./gallery-view";
import { PlateView, QuoteView, StatsView } from "./plate-views";

/** What a project's editor has and no other document's does. */
export const PROJECT_EXTENSIONS = [
  PlateNode.extend({ addNodeView: () => ReactNodeViewRenderer(PlateView) }),
  PlateGalleryNode.extend({
    addNodeView: () => ReactNodeViewRenderer(GalleryView),
  }),
  PlateStatsNode.extend({
    addNodeView: () => ReactNodeViewRenderer(StatsView),
  }),
  PlateQuoteNode.extend({
    addNodeView: () => ReactNodeViewRenderer(QuoteView),
  }),
  PlateColumnsNode.extend({
    renderHTML: ({ HTMLAttributes }) => [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-plate-columns": "",
        class: "my-6 grid gap-4 md:grid-cols-2",
      }),
      0,
    ],
  }),
  PlateColumnNode.extend({
    renderHTML: ({ HTMLAttributes }) => [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-plate-column": "",
        class: "min-w-0 border border-foreground/30 border-dashed px-3 py-2",
      }),
      0,
    ],
  }),
];

const insert = (content: object) => (e: Editor) =>
  e.chain().focus().insertContent(content).run();

const PROJECT_BLOCKS: Block[] = [
  {
    id: "plate",
    icon: <PanelTop />,
    run: insert({ type: "plate", attrs: { title: "" } }),
  },
  {
    id: "plateGallery",
    icon: <GalleryHorizontal />,
    run: insert({ type: "plateGallery" }),
  },
  {
    id: "plateStats",
    icon: <BarChart3 />,
    run: insert({
      type: "plateStats",
      attrs: { items: [{ value: "", label: "" }] },
    }),
  },
  {
    id: "plateQuote",
    icon: <MessageSquareQuote />,
    run: insert({ type: "plateQuote" }),
  },
  {
    id: "plateColumns",
    icon: <Columns2 />,
    run: insert({
      type: "plateColumns",
      content: [
        { type: "plateColumn", content: [{ type: "paragraph" }] },
        { type: "plateColumn", content: [{ type: "paragraph" }] },
      ],
    }),
  },
];

/** A project's blocks first, then the document's. */
export const PROJECT_INSERT_GROUPS: BlockGroup[] = [
  { id: "project", blocks: PROJECT_BLOCKS },
  ...INSERT_GROUPS,
];

/** What a project's editor adds: its blocks, and the slash menu that offers them first. */
export const PROJECT_TIPTAP = {
  extensions: PROJECT_EXTENSIONS,
  groups: PROJECT_INSERT_GROUPS,
};
