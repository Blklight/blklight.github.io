"use client";

import type { Editor } from "@tiptap/react";
import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import type { StoreApi, UseBoundStore } from "zustand";
import { DEFAULT_COVER_SETTINGS } from "@/components/document";
import { FONT_OPTIONS } from "@/components/document/constants";
import { useDocumentDesign } from "@/components/document/use-document-design";
import { SavePill } from "@/components/escrever/document-paper-header";
import { EditorDialogs } from "@/components/escrever/editor/editor-dialogs";
import type { DocumentFormValues } from "@/components/escrever/use-document-form";
import { typeTheme } from "@/components/feed/cards/card-theme";
import { Navbar } from "@/components/navbar";
import { cn } from "@/lib/utils";
import type { DocumentDesignStore } from "@/store/create-document-design-store";
import type { DocumentStatus, Typography } from "@/types/api.types";
import { Choice } from "./block-frame";
import { ProjectCanvas } from "./project-canvas";

const CHIP =
  "border border-foreground px-2 py-1 font-mono text-xs uppercase tracking-wider";

/** A project's editor page: the showcase to write on, under a bar with its type, state, font, save and publish. */
export function ProjectEditorPage({
  editor,
  form,
  designStore,
  author,
  status,
  save,
  wordCount,
  actions,
}: {
  editor: Editor;
  form: UseFormReturn<DocumentFormValues>;
  designStore: UseBoundStore<StoreApi<DocumentDesignStore>>;
  author?: { displayName?: string | null; username?: string | null } | null;
  status: DocumentStatus;
  save: { lastSaved: Date | null; isSaving: boolean };
  wordCount: number;
  /** Save, preview and publish, as every editor has them. */
  actions: ReactNode;
}) {
  const tk = useTranslations("kinds.project");
  const tStatus = useTranslations("documentStatus");
  const tEditor = useTranslations("editor");
  const tFooter = useTranslations("editor.paperFooter");
  const [linkOpen, setLinkOpen] = useState(false);
  const {
    fontClass,
    typography,
    setTypography,
    coverImage,
    setCoverImage,
    setCoverSettings,
  } = useDocumentDesign(designStore);
  const onCoverChange = (url: string | null) => {
    setCoverImage(url);
    if (!url) setCoverSettings({ ...DEFAULT_COVER_SETTINGS });
  };
  return (
    <>
      <Navbar />
      <ProjectCanvas
        editor={editor}
        control={form.control}
        fontClass={fontClass}
        typography={typography}
        byline={author?.displayName || author?.username}
        coverUrl={coverImage ?? null}
        onCoverChange={onCoverChange}
        onShowLinkModal={() => setLinkOpen(true)}
        bar={
          <>
            <span
              className={cn(
                CHIP,
                typeTheme("project").solid,
                "background-texture border-transparent",
              )}
            >
              {tk("label")}
            </span>
            <span className={CHIP}>{tStatus(status)}</span>
            <Choice
              label={tEditor("font")}
              options={FONT_OPTIONS.map((f) => f.id as Typography)}
              value={typography}
              onChange={setTypography}
              name={(id) => FONT_OPTIONS.find((f) => f.id === id)?.name ?? id}
            />
            <div className="ml-auto flex items-center gap-2">
              <span className="hidden font-mono text-xs text-muted-foreground tabular-nums sm:inline">
                {tFooter("words", { count: wordCount })}
              </span>
              <SavePill {...save} />
              {actions}
            </div>
          </>
        }
      />
      <EditorDialogs
        editor={editor}
        linkOpen={linkOpen}
        onLinkClose={() => setLinkOpen(false)}
        coverOpen={false}
        onCoverClose={() => {}}
        onCoverSubmit={onCoverChange}
      />
    </>
  );
}
