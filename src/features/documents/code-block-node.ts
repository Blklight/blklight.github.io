import CodeBlock from "@tiptap/extension-code-block";

const data = (name: string, parse: (value: string) => unknown = (v) => v) => ({
  parseHTML: (el: HTMLElement) => {
    const value = el.getAttribute(`data-${name}`);
    return value === null ? null : parse(value);
  },
  renderHTML: (attrs: Record<string, unknown>) => {
    const value = attrs[name === "line-numbers" ? "lineNumbers" : name];
    return value === null || value === undefined
      ? {}
      : { [`data-${name}`]: String(value) };
  },
});

/**
 * StarterKit's code block with the reader's extras: file name, highlighted
 * lines ("2, 4-6"), first line number, line numbers on/off, a caption and an
 * error look. Shared by the editor and the reader's schema, so both read and
 * keep the same attributes.
 */
export const CodeBlockNode = CodeBlock.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      filename: { default: null, ...data("filename") },
      highlight: { default: null, ...data("highlight") },
      start: { default: null, ...data("start", Number) },
      lineNumbers: {
        default: true,
        ...data("line-numbers", (v) => v !== "false"),
      },
      caption: { default: null, ...data("caption") },
      error: { default: false, ...data("error", (v) => v === "true") },
    };
  },
});

export interface CodeBlockOptions {
  filename: string | null;
  /** Lines to highlight, as typed: "2, 4-6". */
  highlight: string | null;
  start: number | null;
  lineNumbers: boolean;
  caption: string | null;
  error: boolean;
}

/** The node's attributes with defaults, tolerant of old or partial JSON. */
export function codeBlockOptions(
  attrs: Record<string, unknown> | undefined,
): CodeBlockOptions {
  const text = (v: unknown) =>
    typeof v === "string" && v.trim() ? v.trim() : null;
  const start = Number(attrs?.start);
  return {
    filename: text(attrs?.filename),
    highlight: text(attrs?.highlight),
    start: Number.isInteger(start) && start > 0 ? start : null,
    lineNumbers: attrs?.lineNumbers !== false,
    caption: text(attrs?.caption),
    error: attrs?.error === true,
  };
}

/** "2, 4-6" → {2, 4, 5, 6}; numbers are the lines as shown (with `start`). Caps a range at 500 lines. */
export function parseLineRanges(value: string | null): Set<number> {
  const lines = new Set<number>();
  for (const part of (value ?? "").split(",")) {
    const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) continue;
    const from = Number(match[1]);
    const to = Math.min(Number(match[2] ?? match[1]), from + 500);
    for (let n = from; n <= to; n++) lines.add(n);
  }
  return lines;
}
