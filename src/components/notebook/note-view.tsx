"use client";

import {
  NodeViewContent,
  type NodeViewProps,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from "@tiptap/react";
import { StickyNote } from "lucide-react";
import { useTranslations } from "next-intl";
import { NoteNode } from "@/features/notebook/note-node";
import { Filed, type NotePaperColor } from "./filed";

/** The note in its paper: the title is typed on the tab; Enter there goes into the note. */
function NoteView({ node, updateAttributes, editor, getPos }: NodeViewProps) {
  const t = useTranslations("notebook.note");
  return (
    <NodeViewWrapper className="not-prose">
      <Filed
        color={node.attrs.color as NotePaperColor}
        tab={
          <>
            <StickyNote aria-hidden className="size-3.5 shrink-0" />
            <input
              value={node.attrs.title as string}
              onChange={(e) => updateAttributes({ title: e.target.value })}
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                const pos = getPos();
                if (typeof pos !== "number") return;
                // TipTap's focus waits a frame; focus now so the next key lands in the note.
                editor.commands.setTextSelection(pos + 2);
                editor.view.focus();
              }}
              placeholder={t("placeholder")}
              aria-label={t("title")}
              disabled={!editor.isEditable}
              className="field-sizing-content min-w-16 max-w-[40ch] bg-transparent font-bold uppercase tracking-widest outline-none placeholder:text-dark/50"
            />
          </>
        }
      >
        <NodeViewContent />
      </Filed>
    </NodeViewWrapper>
  );
}

export const NoteWithView = NoteNode.extend({
  addNodeView() {
    return ReactNodeViewRenderer(NoteView);
  },
});
