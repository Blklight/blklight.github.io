"use client";

import CodeBlock from "@tiptap/extension-code-block";
import {
  NodeViewContent,
  type NodeViewProps,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from "@tiptap/react";
import { useTranslations } from "next-intl";
import { CODE_LANGUAGES } from "@/lib/highlighter";

/** The code block in the editor: the code as typed, with its language picker on top. */
function CodeBlockView({ node, updateAttributes, editor }: NodeViewProps) {
  const t = useTranslations("code");
  return (
    <NodeViewWrapper className="relative">
      <div contentEditable={false} className="absolute top-2 right-2 z-10">
        <select
          aria-label={t("language")}
          value={(node.attrs.language as string | null) ?? ""}
          disabled={!editor.isEditable}
          onChange={(e) =>
            updateAttributes({ language: e.target.value || null })
          }
          className="h-7 cursor-pointer border border-current/20 bg-background px-1.5 font-mono text-[0.7rem] uppercase tracking-wider text-foreground focus-visible:outline-2 focus-visible:outline-current disabled:cursor-default"
        >
          <option value="">{t("plain")}</option>
          {CODE_LANGUAGES.map((language) => (
            <option key={language} value={language}>
              {language}
            </option>
          ))}
        </select>
      </div>
      <pre>
        <NodeViewContent<"code"> as="code" />
      </pre>
    </NodeViewWrapper>
  );
}

/** StarterKit's code block with the language picker; the stored JSON is unchanged. */
export const CodeBlockWithLanguage = CodeBlock.extend({
  addNodeView() {
    return ReactNodeViewRenderer(CodeBlockView);
  },
});
