import type { Content, Editor, Extensions } from "@tiptap/core";
import Highlight from "@tiptap/extension-highlight";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import TextAlign from "@tiptap/extension-text-align";
import Typography from "@tiptap/extension-typography";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRef } from "react";
import { CodeBlockWithLanguage } from "@/components/escrever/code-block-view";
import {
  type BlockGroup,
  BOOK_INSERT_GROUPS,
  CONTRACT_INSERT_GROUPS,
  NOTEBOOK_INSERT_GROUPS,
} from "@/components/escrever/editor-toolbar";
import {
  imageFiles,
  pastedImageFiles,
  uploadAndInsert,
} from "@/components/escrever/image-insert";
import { SignatureAreaWithView } from "@/components/escrever/signature-area-view";
import { SlashCommand } from "@/components/escrever/slash-command";
import { useUploadToast } from "@/features/uploads/api";

/**
 * The writing editor every document and book section shares: the same marks,
 * headings, images (pasted or dropped files are uploaded, not embedded),
 * links and slash menu. The content seeds once; key the caller per document.
 */
export function useDocumentTiptap({
  content,
  placeholder,
  onUpdate,
  className = "focus:outline-none min-h-[50vh] text-foreground",
  variant = "document",
  extensions = [],
  groups,
}: {
  content?: Content | null;
  /** A book section offers only the blocks a book page takes; every extension stays loaded so older text keeps its nodes. */
  variant?: "document" | "book" | "contract" | "notebook";
  /** Nodes and behaviour only this editor needs (a notebook page's subpages and cells). Read once. */
  extensions?: Extensions;
  /** What "/" offers, over the variant's own (a project's blocks). Read once. */
  groups?: BlockGroup[];
  /** Read on each render, so a language switch shows without rebuilding the editor. */
  placeholder: string;
  onUpdate?: (editor: Editor) => void;
  className?: string;
}) {
  const placeholderRef = useRef(placeholder);
  placeholderRef.current = placeholder;
  // The handlers are set up once with the editor; refs keep them current.
  const uploadMessages = useUploadToast("image");
  const uploadToast = useRef(uploadMessages);
  uploadToast.current = uploadMessages;
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  return useEditor({
    // The notebook only renders in the browser: its text is there on the first paint, with no empty frame.
    immediatelyRender: variant === "notebook",
    content: content ?? undefined,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        link: false,
        codeBlock: false,
      }),
      CodeBlockWithLanguage,
      SignatureAreaWithView,
      Placeholder.configure({ placeholder: () => placeholderRef.current }),
      ImageExtension.configure({
        HTMLAttributes: { class: "max-w-full h-auto" },
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class:
            "underline underline-offset-4 hover:opacity-80 transition-colors",
        },
      }),
      Highlight.configure({
        HTMLAttributes: { class: "doc-mark" },
      }),
      Typography,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      groups
        ? SlashCommand.configure({ groups })
        : variant === "book"
          ? SlashCommand.configure({ groups: BOOK_INSERT_GROUPS })
          : variant === "contract"
            ? SlashCommand.configure({ groups: CONTRACT_INSERT_GROUPS })
            : variant === "notebook"
              ? SlashCommand.configure({ groups: NOTEBOOK_INSERT_GROUPS })
              : SlashCommand,
      ...extensions,
    ],
    editorProps: {
      attributes: { class: className },
      handlePaste: (view, event) => {
        const files = pastedImageFiles(event.clipboardData);
        if (files.length === 0) return false;
        for (const file of files)
          void uploadAndInsert(view, file, uploadToast.current);
        return true;
      },
      handleDrop: (view, event, _slice, moved) => {
        const files = moved ? [] : imageFiles(event.dataTransfer?.files);
        if (files.length === 0) return false;
        event.preventDefault();
        const pos = view.posAtCoords({
          left: event.clientX,
          top: event.clientY,
        })?.pos;
        for (const file of files)
          void uploadAndInsert(view, file, uploadToast.current, pos);
        return true;
      },
    },
    onUpdate: ({ editor }) => onUpdateRef.current?.(editor),
  });
}
