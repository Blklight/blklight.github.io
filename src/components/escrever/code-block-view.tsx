"use client";

import type { Node as PMNode } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view";
import {
  NodeViewContent,
  type NodeViewProps,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from "@tiptap/react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { CodeOutput } from "@/components/escrever/code-output";
import { FRAME } from "@/components/reader/code-frame";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import {
  CodeBlockNode,
  type CodeBlockOptions,
  codeBlockOptions,
} from "@/features/documents/code-block-node";
import { selectCell } from "@/features/notebook/cells";
import { CODE_LANGUAGES, loadHighlighter } from "@/lib/highlighter";
import { cn } from "@/lib/utils";

const FIELD = "grid gap-1.5";

/** The block's settings that don't fit the header: lines, numbering, caption, error. */
function CodeBlockSettings({
  options,
  update,
  disabled,
}: {
  options: CodeBlockOptions;
  update: (attrs: Partial<CodeBlockOptions>) => void;
  disabled: boolean;
}) {
  const t = useTranslations("code");
  const id = useId();
  return (
    <Popover>
      <PopoverTrigger
        disabled={disabled}
        aria-label={t("settings")}
        className="ms-auto flex size-7 cursor-pointer items-center justify-center rounded-md text-current/75 hover:bg-current/10 hover:text-current focus-visible:outline-2 focus-visible:outline-current disabled:cursor-default disabled:opacity-40"
      >
        <SlidersHorizontal className="size-4" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 gap-3">
        <div className={FIELD}>
          <Label htmlFor={`${id}-hl`}>{t("highlight")}</Label>
          <Input
            id={`${id}-hl`}
            value={options.highlight ?? ""}
            placeholder={t("highlightPlaceholder")}
            onChange={(e) => update({ highlight: e.target.value || null })}
          />
        </div>
        <div className={FIELD}>
          <Label htmlFor={`${id}-start`}>{t("start")}</Label>
          <Input
            id={`${id}-start`}
            type="number"
            min={1}
            value={options.start ?? ""}
            placeholder="1"
            onChange={(e) => {
              const n = Number(e.target.value);
              update({ start: Number.isInteger(n) && n > 1 ? n : null });
            }}
          />
        </div>
        <div className={FIELD}>
          <Label htmlFor={`${id}-caption`}>{t("caption")}</Label>
          <Input
            id={`${id}-caption`}
            value={options.caption ?? ""}
            onChange={(e) => update({ caption: e.target.value || null })}
          />
        </div>
        <Label className="justify-between">
          {t("lineNumbers")}
          <Switch
            checked={options.lineNumbers}
            onCheckedChange={(lineNumbers) => update({ lineNumbers })}
          />
        </Label>
        <Label className="justify-between">
          {t("errorLook")}
          <Switch
            checked={options.error}
            onCheckedChange={(error) => update({ error })}
          />
        </Label>
      </PopoverContent>
    </Popover>
  );
}

/**
 * The code block in the editor: the reader's frame, with the language as a
 * picker, the file name typed in the header and the rest behind a button.
 */
function CodeBlockView({
  node,
  updateAttributes,
  editor,
  getPos,
}: NodeViewProps) {
  const t = useTranslations("code");
  const options = codeBlockOptions(node.attrs);
  const update = (attrs: Partial<CodeBlockOptions>) => updateAttributes(attrs);
  const disabled = !editor.isEditable;
  // Only a notebook page's code block has these attributes.
  const output = (node.attrs.output as string | null | undefined) ?? null;
  return (
    <NodeViewWrapper>
      <div
        className={cn(
          FRAME.shell,
          output !== null && "mb-0",
          options.error &&
            "bg-red-500/[0.08] shadow-[0_0_0_1px_rgb(239_68_68/0.4)]",
        )}
      >
        <div contentEditable={false} className={FRAME.header}>
          <label className="relative flex shrink-0 items-center">
            <span className="sr-only">{t("language")}</span>
            <select
              value={(node.attrs.language as string | null) ?? ""}
              disabled={disabled}
              onChange={(e) =>
                updateAttributes({ language: e.target.value || null })
              }
              className={cn(
                FRAME.label,
                "h-7 cursor-pointer appearance-none rounded-md bg-transparent [field-sizing:content] pr-6 pl-1.5 -ml-1.5 hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-current disabled:cursor-default",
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
          <span aria-hidden className="h-4 w-px shrink-0 bg-current/20" />
          <input
            aria-label={t("filename")}
            value={options.filename ?? ""}
            placeholder={t("filenamePlaceholder")}
            disabled={disabled}
            onChange={(e) => update({ filename: e.target.value || null })}
            className="h-7 min-w-0 flex-1 rounded-md bg-transparent px-1.5 font-mono text-xs text-current/85 outline-none placeholder:text-current/40 hover:bg-current/5 focus-visible:bg-current/5"
          />
          <CodeBlockSettings
            options={options}
            update={update}
            disabled={disabled}
          />
        </div>
        <pre className={cn(FRAME.panel, options.error && "border-red-500/30")}>
          <NodeViewContent<"code"> as="code" />
        </pre>
        {options.caption && (
          <p
            contentEditable={false}
            className="px-3 pt-2 pb-1.5 font-sans text-xs text-current/75"
          >
            {options.caption}
          </p>
        )}
      </div>
      {output !== null && (
        <CodeOutput
          editor={editor}
          output={output}
          outputImage={node.attrs.outputImage as string | null}
          error={options.error}
          update={updateAttributes}
          onLeave={() => {
            const pos = getPos();
            if (typeof pos === "number") selectCell(editor, pos);
          }}
        />
      )}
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
export const CodeBlockWithLanguage = CodeBlockNode.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockView);
  },
  addProseMirrorPlugins() {
    return [...(this.parent?.() ?? []), highlightPlugin()];
  },
});
