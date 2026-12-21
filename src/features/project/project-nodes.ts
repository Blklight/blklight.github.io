import { mergeAttributes, Node } from "@tiptap/core";

/**
 * A project's document nodes, shared by the editor and the reader's schema. A `plate` is the title band that opens a
 * section: everything after it, up to the next band, belongs to that section. The other nodes are the blocks only a
 * project shows (galleries, figures, quotes, two columns); text, images and code stay the document's own.
 */

/** An attribute kept as JSON in the HTML (arrays and objects). */
function jsonAttr(name: string, fallback: unknown) {
  return {
    default: fallback,
    parseHTML: (el: HTMLElement) => {
      try {
        return JSON.parse(el.getAttribute(`data-${name}`) ?? "");
      } catch {
        return fallback;
      }
    },
    renderHTML: (attrs: Record<string, unknown>) => ({
      [`data-${name}`]: JSON.stringify(attrs[name] ?? fallback),
    }),
  };
}

function textAttr(name: string, fallback: string | null) {
  return {
    default: fallback,
    parseHTML: (el: HTMLElement) => el.getAttribute(`data-${name}`) ?? fallback,
    renderHTML: (attrs: Record<string, unknown>) =>
      attrs[name] == null ? {} : { [`data-${name}`]: String(attrs[name]) },
  };
}

function atom(
  name: string,
  attrs: Record<
    string,
    ReturnType<typeof textAttr> | ReturnType<typeof jsonAttr>
  >,
) {
  const tag = `div[data-${name}]`;
  return Node.create({
    name,
    group: "block",
    atom: true,
    draggable: true,
    addAttributes: () => attrs,
    parseHTML: () => [{ tag }],
    renderHTML: ({ HTMLAttributes }) => [
      "div",
      mergeAttributes(HTMLAttributes, { [`data-${name}`]: "" }),
    ],
  });
}

export const PlateNode = atom("plate", {
  title: textAttr("title", ""),
  tone: textAttr("tone", "tinta"),
  imageUrl: textAttr("image-url", null),
  align: textAttr("align", "left"),
  size: textAttr("size", "low"),
  texture: jsonAttr("texture", true),
});

export const PlateGalleryNode = atom("plateGallery", {
  images: jsonAttr("images", []),
  layout: textAttr("layout", "wide"),
  ratio: textAttr("ratio", "16 / 10"),
  frame: textAttr("frame", "none"),
});

export const PlateStatsNode = atom("plateStats", {
  items: jsonAttr("items", []),
});

export const PlateQuoteNode = atom("plateQuote", {
  text: textAttr("text", ""),
  cite: textAttr("cite", ""),
});

export const PlateColumnNode = Node.create({
  name: "plateColumn",
  content: "block+",
  isolating: true,
  parseHTML: () => [{ tag: "div[data-plate-column]" }],
  renderHTML: ({ HTMLAttributes }) => [
    "div",
    mergeAttributes(HTMLAttributes, { "data-plate-column": "" }),
    0,
  ],
});

/** Two blocks side by side on wide screens; stacked below that. */
export const PlateColumnsNode = Node.create({
  name: "plateColumns",
  group: "block",
  content: "plateColumn plateColumn",
  isolating: true,
  draggable: true,
  parseHTML: () => [{ tag: "div[data-plate-columns]" }],
  renderHTML: ({ HTMLAttributes }) => [
    "div",
    mergeAttributes(HTMLAttributes, { "data-plate-columns": "" }),
    0,
  ],
});

export const PROJECT_NODES = [
  PlateNode,
  PlateGalleryNode,
  PlateStatsNode,
  PlateQuoteNode,
  PlateColumnNode,
  PlateColumnsNode,
];
