"use client";

import CodeBlock from "@tiptap/extension-code-block";
import type { Node as PMNode } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view";
import {
  NodeViewContent,
  type NodeViewProps,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from "@tiptap/react";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { FRAME } from "@/components/reader/code-frame";
import { CODE_LANGUAGES, loadHighlighter } from "@/lib/highlighter";
import { cn } from "@/lib/utils";

/** The code block in the editor: the reader's frame, with the language as a picker. */
function CodeBlockView({ node, updateAttributes, editor }: NodeViewProps) {
  const t = useTranslations("code");
  return (
    <NodeViewWrapper className={FRAME.shell}>
      <div contentEditable={false} className={FRAME.header}>
        <label className="relative flex items-center">
          <span className="sr-only">{t("language")}</span>
          <select
            value={(node.attrs.language as string | null) ?? ""}
            disabled={!editor.isEditable}
            onChange={(e) =>
              updateAttributes({ language: e.target.value || null })
            }
            className={cn(
              FRAME.label,
              "h-7 cursor-pointer appearance-none rounded-md bg-transparent pr-6 pl-1.5 -ml-1.5 hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-current disabled:cursor-default",
            )}
          >
            <option value="" className="bg-background text-foreground">
              {t("plain")}
            </option>
            {CODE_LANGUAGES.map((language) => (
              <option
                key={language}
                value={language}
                className="bg-background text-foreground"
              >
                {language}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute right-1.5 size-3.5 opacity-70"
          />
        </label>
      </div>
      <pre className={FRAME.panel}>
        <NodeViewContent<"code"> as="code" />
      </pre>
    </NodeViewWrapper>
  );
}

type Highlighter = Awaited<ReturnType<typeof loadHighlighter>>;

/** Loaded highlighters by language; null for a language Shiki does not have. */
const highlighters = new Map<string, Highlighter>();
const highlightKey = new PluginKey<DecorationSet>("codeHighlight");

// shortcut: every code block is re-tokenized on each change; fine for article-sized code, cache per node if long blocks lag.
function decorate(doc: PMNode, missing: (language: string) => void) {
  const decorations: Decoration[] = [];
  doc.descendants((node, pos) => {
    if (node.type.name !== "codeBlock") return true;
    const language = node.attrs.language as string | null;
    if (!language) return false;
    if (!highlighters.has(language)) {
      missing(language);
      return false;
    }
    const highlighter = highlighters.get(language);
    if (!highlighter) return false;
    let from = pos + 1;
    for (const line of highlighter.tokens(node.textContent)) {
      for (const token of line) {
        const to = from + token.content.length;
        if (token.htmlStyle)
          decorations.push(
            Decoration.inline(from, to, {
              class: "shiki-token",
              style: Object.entries(token.htmlStyle)
                .map(([k, v]) => `${k}:${v}`)
                .join(";"),
            }),
          );
        from = to;
      }
      from += 1;
    }
    return false;
  });
  return DecorationSet.create(doc, decorations);
}

/** Colors the code as typed, with the reader's Shiki themes, as decorations. */
function highlightPlugin() {
  let view: EditorView | null = null;
  const loading = new Set<string>();
  const missing = (language: string) => {
    if (loading.has(language)) return;
    loading.add(language);
    loadHighlighter(language)
      .catch(() => null)
      .then((highlighter) => {
        highlighters.set(language, highlighter);
        if (view && !view.isDestroyed)
          view.dispatch(view.state.tr.setMeta(highlightKey, true));
      });
  };
  return new Plugin<DecorationSet>({
    key: highlightKey,
    state: {
      init: (_, state) => decorate(state.doc, missing),
      apply: (tr, old, _, state) =>
        tr.docChanged || tr.getMeta(highlightKey)
          ? decorate(state.doc, missing)
          : old,
    },
    props: {
      decorations: (state) => highlightKey.getState(state),
    },
    view: (editorView) => {
      view = editorView;
      return {
        destroy: () => {
          view = null;
        },
      };
    },
  });
}

/** StarterKit's code block with the language picker and Shiki colors; the stored JSON is unchanged. */
export const CodeBlockWithLanguage = CodeBlock.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockView);
  },
  addProseMirrorPlugins() {
    return [...(this.parent?.() ?? []), highlightPlugin()];
  },
});
