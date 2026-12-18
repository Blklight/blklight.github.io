"use client";

import type { Content } from "@tiptap/core";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  CoverImageEditor,
  DEFAULT_COVER_SETTINGS,
  EditorStyles,
  useDocumentDesign,
} from "@/components/document";
import {
  DocumentFooterRenderer,
  DocumentHeaderRenderer,
} from "@/components/document/letterhead-renderer";
import {
  isSignatureVisible,
  SignatureBlock,
} from "@/components/document/signature-block";
import type { DesignTab } from "@/components/escrever/design/sidebar";
import { DocumentPaperFooter } from "@/components/escrever/document-paper-footer";
import {
  barBlocks,
  DocumentPaperHeader,
} from "@/components/escrever/document-paper-header";
import {
  documentToDesign,
  PLAIN_TEXTURE,
  SURFACE_TABS,
} from "@/components/escrever/editor/design-config";
import { DesignPanels } from "@/components/escrever/editor/design-panels";
import { EditorArea } from "@/components/escrever/editor/editor-area";
import { EditorDialogs } from "@/components/escrever/editor/editor-dialogs";
import { ExercisesAside } from "@/components/escrever/editor/exercises-aside";
import { HeaderActions } from "@/components/escrever/editor/header-actions";
import { TitleFields } from "@/components/escrever/editor/title-fields";
import { useContractParties } from "@/components/escrever/editor/use-contract-parties";
import { useDocumentSave } from "@/components/escrever/editor/use-document-save";
import { useEditorPanels } from "@/components/escrever/editor/use-editor-panels";
import { useLetterheadContext } from "@/components/escrever/editor/use-letterhead-context";
import { CONTRACT_TEXT_BLOCKS } from "@/components/escrever/editor-toolbar";
import {
  DesignRegion,
  type SidePanel,
  SideTabs,
} from "@/components/escrever/side-panel";
import { useDocumentForm } from "@/components/escrever/use-document-form";
import { useDocumentTiptap } from "@/components/escrever/use-document-tiptap";
import { Navbar } from "@/components/navbar";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import {
  type DocumentKind,
  kindByType,
} from "@/features/documents/document-kinds";
import { documentDesignKey } from "@/lib/user-storage";
import { cn } from "@/lib/utils";
import { createDocumentDesignStore } from "@/store/create-document-design-store";
import type { DocumentStatus, MyDocumentDetail } from "@/types/api.types";

interface DocumentEditorProps {
  /**
   * When provided, the editor starts in edit mode for this existing document
   * (GET /documents/:id already fetched): documentId starts set, the form and
   * the design store hydrate from it, and PublishPanel is pre-filled. When
   * absent, behavior is identical to the legacy /write create flow.
   */
  initialValues?: MyDocumentDetail;
  /** Type of a new document, from its /write/<tipo> page. */
  kind?: DocumentKind;
}

export function DocumentEditor({
  initialValues,
  kind: newKind,
}: DocumentEditorProps) {
  const t = useTranslations("editor");
  const tk = useTranslations("kinds");
  const kind = initialValues
    ? kindByType(initialValues.typeName)
    : (newKind ?? kindByType("article"));
  const docType = kind.type;
  const isContract = docType === "contract";
  const isTutorial = docType === "tutorial";
  const typeLabel = tk(`${kind.type}.label`);
  const [mounted, setMounted] = useState(false);

  // --- Form (RHF — content only) ---
  const { form, title, isValid, errors, handleSubmit, setValue, draftContent } =
    useDocumentForm(
      initialValues
        ? {
            title: initialValues.title,
            subtitle: initialValues.abstract ?? undefined,
            content: initialValues.content ?? undefined,
          }
        : undefined,
    );

  // --- Design (per-document store instance, own localStorage key) ---
  const [designStore] = useState(() => {
    const name = documentDesignKey(initialValues?.id);
    const store = createDocumentDesignStore({ name });
    if (initialValues) {
      store.getState().loadDesignSnapshot(documentToDesign(initialValues));
    }
    return store;
  });

  // --- Design (store + computed — read-only for preview) ---
  const {
    paperTexture: designPaperTexture,
    documentHeader,
    documentFooter,
    typography,
    setTypography,
    coverImage,
    coverSettings,
    setCoverImage,
    setCoverSettings,
    paperColors: designPaperColors,
    fontClass,
    textureStyle: designTextureStyle,
    paperStyle,
  } = useDocumentDesign(designStore);
  // Contracts print on plain white paper: no paper color, texture or grain.
  const paperColors = isContract ? null : designPaperColors;
  const textureStyle = isContract ? {} : designTextureStyle;
  const paperGrains = isContract ? null : paperStyle.grains;
  const paperTexture = isContract ? PLAIN_TEXTURE : designPaperTexture;

  // Organization the document is published under (null = "Pessoal"), chosen on
  // the publish page; every save here sends it back unchanged.
  const organizationId = initialValues?.organization?.id ?? null;
  const { letterheadContext, signatureContext } = useLetterheadContext(
    initialValues,
    organizationId,
    typeLabel,
  );
  const documentStatus: DocumentStatus = initialValues?.status ?? "draft";
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showCoverUrlInput, setShowCoverUrlInput] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);

  const panels = useEditorPanels({ isContract, hasCover: !!coverImage });
  const {
    sidePanel,
    setSidePanel,
    toggleSidePanel,
    activeTab,
    paperTab,
    partsTab,
    pickRegion,
    isDesignMode,
    isCoverMode,
    isWide,
  } = panels;
  const isExercisesMode = sidePanel === "exercises";

  // --- TipTap Editor ---
  // Seed the initial content only once (mounted instance is keyed by the id
  // at the page level, so a fresh editor is created per document).
  const editor = useDocumentTiptap({
    content: initialValues?.content as Content | null | undefined,
    placeholder: tk(`${kind.type}.contentPlaceholder`),
    variant: isContract ? "contract" : "document",
    onUpdate: (e) => {
      const text = e.getText();
      setValue("content", e.getJSON(), { shouldDirty: true });
      setWordCount(text.split(/\s+/).filter(Boolean).length);
      setCharCount(text.length);
    },
  });

  // --- Mount ---
  useEffect(() => {
    setMounted(true);
  }, []);

  // Restore the local draft into TipTap after the editor is mounted. RHF is
  // already reset by useDocumentForm, so this only rehydrates the editor view
  // without marking the form dirty.
  const restoredDraftRef = useRef(false);
  useEffect(() => {
    if (!editor || initialValues || !draftContent || restoredDraftRef.current) {
      return;
    }
    restoredDraftRef.current = true;
    // Out of the undo history, so Ctrl+Z cannot erase the restored draft.
    editor
      .chain()
      .setMeta("addToHistory", false)
      .setContent(draftContent as Content, { emitUpdate: false })
      .run();
    const text = editor.getText();
    setWordCount(text.split(/\s+/).filter(Boolean).length);
    setCharCount(text.length);
  }, [draftContent, editor, initialValues]);

  // Design mode shows the paper as it will look: the text is read-only.
  useEffect(() => {
    editor?.setEditable(!isDesignMode);
  }, [editor, isDesignMode]);

  // Activity (cacheComponents) hides the page instead of unmounting it: close on hide.
  useLayoutEffect(() => {
    return () => {
      setShowLinkModal(false);
      setShowCoverUrlInput(false);
      setSidePanel(null);
    };
  }, [setSidePanel]);

  // --- Save, autosave, publish ---
  const {
    documentId,
    isSaving,
    isPublishing,
    lastSaved,
    onSave,
    openPublish,
    buildSavePayload,
  } = useDocumentSave({
    initialId: initialValues?.id,
    docType,
    isContract,
    organizationId,
    designStore,
    form,
    editor,
  });

  const { draftParties, setDraftParties, contractParties } = useContractParties(
    isContract ? documentId : undefined,
  );

  const onSideTab = (panel: SidePanel) => {
    // Exercises belong to a saved document: save a new one on the way in.
    if (panel === "exercises" && !documentId && !isExercisesMode)
      void onSave(form.getValues());
    toggleSidePanel(panel);
  };

  // --- Loading state ---
  if (!mounted || !editor) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-foreground border-t-transparent animate-spin" />
      </div>
    );
  }

  const region = (tab: DesignTab) => ({
    active: isDesignMode,
    tab,
    selected:
      isDesignMode &&
      (isWide ? tab === paperTab || tab === partsTab : tab === activeTab),
    onSelect: pickRegion,
  });

  return (
    <>
      <Navbar />
      <div className={`min-h-screen ${fontClass}`}>
        {/* Background dots */}
        <div
          className="fixed inset-0 opacity-40 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle, hsl(var(--foreground) / 0.15) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        {/* Editor Styles */}
        <EditorStyles />
        <main
          className={cn(
            "relative z-10 py-12 bg-background rounded-xs",
            isExercisesMode && "lg:pr-[50%]",
          )}
        >
          <div className="mx-auto max-w-3xl px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="relative"
            >
              <DocumentPaperHeader
                editor={editor}
                blocks={
                  isContract ? barBlocks(CONTRACT_TEXT_BLOCKS) : undefined
                }
                status={isContract ? null : documentStatus}
                typography={typography}
                onTypographyChange={setTypography}
                type={kind.type}
                typeLabel={typeLabel}
                locked={isDesignMode}
                actions={
                  <HeaderActions
                    isSaving={isSaving}
                    onSave={handleSubmit(onSave)}
                    buildPreview={() =>
                      buildSavePayload({
                        title: form.getValues("title"),
                        subtitle: form.getValues("subtitle"),
                        content: editor.getJSON(),
                      })
                    }
                    isContract={isContract}
                    documentId={documentId}
                    saveNow={() => onSave(form.getValues())}
                    canPublish={isValid && !!title?.trim() && !isPublishing}
                    onPublish={() => void openPublish()}
                  />
                }
                save={{ lastSaved, isSaving }}
                extraTabs={
                  <SideTabs
                    open={sidePanel}
                    onToggle={onSideTab}
                    contract={isContract}
                    tutorial={isTutorial}
                    className="h-8 items-center lg:hidden"
                  />
                }
              />

              {/* Side tabs pinned to the paper's right edge (wide screens);
                  hidden while the design panels sit in the margins. */}
              <div
                className={cn(
                  "absolute top-24 bottom-0 left-full hidden lg:block",
                  (isDesignMode || isCoverMode) && isWide && "lg:hidden",
                )}
              >
                <SideTabs
                  vertical
                  open={sidePanel}
                  onToggle={onSideTab}
                  contract={isContract}
                  tutorial={isTutorial}
                  className="sticky top-32"
                />
              </div>

              {/* Document Container */}
              <PaperSurface
                paperColors={paperColors}
                paperTexture={paperTexture}
                textureStyle={textureStyle}
                grains={paperGrains}
                grainSettings={paperStyle.grainSettings}
                className={cn(
                  "shadow-[0_28px_56px_-28px_rgb(0_0_0/0.45),0_2px_8px_-2px_rgb(0_0_0/0.12)]",
                  isDesignMode &&
                    "outline-2 outline-dashed outline-offset-4 outline-foreground/40",
                )}
                contentClassName="md:p-10 p-8"
              >
                {/* Paper itself (color, texture, grain): the background of design mode. */}
                {isDesignMode && !isContract && (
                  <button
                    type="button"
                    aria-label={t("editPaper")}
                    onClick={() => {
                      // Keep the paper tab already open (texture, grain) instead of jumping back to colors.
                      const current = isWide ? paperTab : activeTab;
                      pickRegion(
                        SURFACE_TABS.includes(current) ? current : "colors",
                      );
                    }}
                    className="absolute inset-0 z-0 cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-current"
                  />
                )}

                {/* Header Letterhead */}
                {documentHeader.enabled && (
                  <DesignRegion {...region("letterhead")} className="mb-4">
                    <DocumentHeaderRenderer
                      header={documentHeader}
                      textContext={letterheadContext}
                    />
                  </DesignRegion>
                )}

                <DesignRegion {...region("font")} label={t("titleAndFont")}>
                  <TitleFields
                    control={form.control}
                    errors={errors}
                    readOnly={isDesignMode}
                    fontClass={fontClass}
                    paperColors={paperColors}
                    titlePlaceholder={tk(`${kind.type}.titlePlaceholder`)}
                    abstractPlaceholder={tk(`${kind.type}.abstractPlaceholder`)}
                  />
                </DesignRegion>

                {/* Cover Image (contracts carry none: a logo belongs in the letterhead) */}
                {!isContract && (
                  <div className="mb-10">
                    <CoverImageEditor
                      coverImage={coverImage ?? null}
                      onCoverChange={() => setShowCoverUrlInput(true)}
                      onCoverRemove={() => {
                        setCoverImage(null);
                        setCoverSettings({ ...DEFAULT_COVER_SETTINGS });
                        if (isCoverMode) setSidePanel(null);
                      }}
                      onEdit={() => toggleSidePanel("cover")}
                      editing={isCoverMode}
                      settings={coverSettings}
                      paperColors={paperColors}
                    />
                  </div>
                )}

                <EditorArea
                  editor={editor}
                  isDesignMode={isDesignMode}
                  isContract={isContract}
                  typography={typography}
                  paperColors={paperColors}
                  contractParties={contractParties}
                  onShowLinkModal={() => setShowLinkModal(true)}
                />

                {/* Signature */}
                {!isContract && isSignatureVisible(signatureContext) && (
                  <DesignRegion {...region("signature")} className="mt-12">
                    <SignatureBlock
                      context={signatureContext}
                      color={paperColors?.text}
                      background={paperColors?.bg}
                    />
                  </DesignRegion>
                )}

                {/* Footer Letterhead */}
                {documentFooter.enabled && (
                  <DesignRegion
                    {...region("letterhead")}
                    label={t("footer")}
                    className="mt-4"
                  >
                    <DocumentFooterRenderer
                      footer={documentFooter}
                      textContext={letterheadContext}
                    />
                  </DesignRegion>
                )}
              </PaperSurface>
              {/* Paper status footer */}
              <DocumentPaperFooter
                wordCount={wordCount}
                charCount={charCount}
              />
            </motion.div>
          </div>
        </main>

        <DesignPanels
          panels={panels}
          designStore={designStore}
          signatureContext={signatureContext}
          isContract={isContract}
          coverImage={coverImage}
          coverSettings={coverSettings}
          onCoverSettingsChange={setCoverSettings}
          documentId={documentId}
          organizationId={organizationId}
          draftParties={draftParties}
          onPartiesChange={setDraftParties}
        />

        {isTutorial && (
          <ExercisesAside
            open={isExercisesMode}
            documentId={documentId}
            onClose={() => setSidePanel(null)}
          />
        )}

        <EditorDialogs
          editor={editor}
          linkOpen={showLinkModal}
          onLinkClose={() => setShowLinkModal(false)}
          coverOpen={showCoverUrlInput}
          onCoverClose={() => setShowCoverUrlInput(false)}
          onCoverSubmit={setCoverImage}
        />
      </div>
    </>
  );
}
