"use client";

import type { Editor } from "@tiptap/react";
import { CoverUrlDialog } from "@/components/document";
import { LinkModal } from "@/components/escrever/modals";

/** The editor's address dialogs: a link on the selected text and the cover image. */
export function EditorDialogs({
  editor,
  linkOpen,
  onLinkClose,
  coverOpen,
  onCoverClose,
  onCoverSubmit,
}: {
  editor: Editor;
  linkOpen: boolean;
  onLinkClose: () => void;
  coverOpen: boolean;
  onCoverClose: () => void;
  onCoverSubmit: (url: string) => void;
}) {
  return (
    <>
      <LinkModal
        isOpen={linkOpen}
        onClose={onLinkClose}
        onSubmit={(url: string) => {
          editor
            .chain()
            .focus()
            .extendMarkRange("link")
            .setLink({ href: url })
            .run();
          onLinkClose();
        }}
        initialUrl={editor.getAttributes("link").href || ""}
      />
      <CoverUrlDialog
        isOpen={coverOpen}
        onClose={onCoverClose}
        onSubmit={onCoverSubmit}
      />
    </>
  );
}
