"use client";

import type { Node as PMNode } from "@tiptap/pm/model";
import { type Editor, EditorContent } from "@tiptap/react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { PaperColors } from "@/components/document/types";
import { BlockHandle } from "@/components/escrever/block-handle";
import {
  type BlockGroup,
  CONTRACT_INSERT_GROUPS,
  CONTRACT_TEXT_BLOCKS,
  EditorBlockMenu,
  EditorBubbleMenu,
} from "@/components/escrever/editor-toolbar";
import { ImageInsertDialog } from "@/components/escrever/image-insert";
import { ContractPartiesContext } from "@/components/escrever/signature-area-view";
import { SlashMenu } from "@/components/escrever/slash-command";
import type { Party } from "@/features/contracts/types";

/** The TipTap body with its menus; read-only and faded in design mode. */
export function EditorArea({
  editor,
  isDesignMode,
  isContract,
  typography,
  paperColors,
  contractParties,
  onShowLinkModal,
  handleSkip,
  insertGroups,
  children,
}: {
  editor: Editor;
  isDesignMode: boolean;
  isContract: boolean;
  typography: string;
  paperColors: PaperColors | null;
  contractParties: Party[];
  onShowLinkModal: () => void;
  /** Blocks the grip leaves to another layer (a notebook's cells). */
  handleSkip?: (node: PMNode) => boolean;
  /** What the "+" offers; a document's blocks when left out. */
  insertGroups?: BlockGroup[];
  /** Layers drawn over the editor while writing (a notebook's cells). */
  children?: ReactNode;
}) {
  return (
    <div
      data-testid="editor-content"
      lang="pt-BR"
      inert={isDesignMode}
      className={`relative z-10 [counter-reset:plate] editor-wrapper doc-prose editor-${typography} ${isContract ? "doc-contract" : ""} ${paperColors ? "custom-paper" : ""} ${isDesignMode ? "pointer-events-none select-none opacity-50 transition-opacity" : ""}`}
      style={{
        ["--custom-text-color" as string]: paperColors?.text,
        ["--custom-muted-color" as string]: paperColors?.muted,
      }}
    >
      {isDesignMode && editor.isEmpty && <DesignSample />}
      <div hidden={isDesignMode && editor.isEmpty}>
        <ContractPartiesContext.Provider value={contractParties}>
          <EditorContent editor={editor} />
        </ContractPartiesContext.Provider>
      </div>
      {!isDesignMode && (
        <>
          <EditorBubbleMenu editor={editor} onShowLinkModal={onShowLinkModal} />
          <EditorBlockMenu
            editor={editor}
            groups={isContract ? CONTRACT_INSERT_GROUPS : insertGroups}
          />
          <BlockHandle
            editor={editor}
            blocks={isContract ? CONTRACT_TEXT_BLOCKS : undefined}
            skip={handleSkip}
          />
          {children}
          <SlashMenu />
          <ImageInsertDialog />
        </>
      )}
    </div>
  );
}

/** Stand-in body for design mode when the document has no text yet. */
function DesignSample() {
  const t = useTranslations("editor");
  return (
    <div aria-hidden>
      <p>{t("sample1")}</p>
      <p>{t("sample2")}</p>
      <h2>{t("sampleHeading")}</h2>
      <p>{t("sample3")}</p>
    </div>
  );
}
