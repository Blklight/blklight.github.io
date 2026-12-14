"use client";

import { useTranslations } from "next-intl";
import { CoverFramePanel, CoverLookPanel } from "@/components/document";
import type { CoverImageSettings } from "@/components/document/cover-image-editor";
import type { DesignTab } from "@/components/escrever/design/sidebar";
import { DesignPanel, SidePanelFrame } from "@/components/escrever/side-panel";
import { TemplatePicker } from "@/components/escrever/template-picker";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { ContractFieldsPanel } from "@/features/contracts/components/contract-fields-panel";
import type { Party } from "@/features/contracts/types";
import type { SignatureContext } from "@/features/documents/design/signature";
import { cn } from "@/lib/utils";
import type { createDocumentDesignStore } from "@/store/create-document-design-store";
import {
  CONTRACT_PAPER_TABS,
  CONTRACT_PARTS_TABS,
  DESIGN_ASIDE,
  PAPER_TABS,
  PARTS_TABS,
} from "./design-config";
import type { EditorPanels } from "./use-editor-panels";

interface DesignPanelsProps {
  panels: EditorPanels;
  designStore: ReturnType<typeof createDocumentDesignStore>;
  signatureContext: SignatureContext;
  isContract: boolean;
  coverImage: string | null | undefined;
  coverSettings: CoverImageSettings;
  onCoverSettingsChange: (settings: CoverImageSettings) => void;
  documentId: string | undefined;
  organizationId: string | null;
  draftParties: Party[] | null;
  onPartiesChange: (parties: Party[]) => void;
}

/**
 * Everything around the paper: design and cover panels in the margins (xl and
 * up) or as bottom sheets, and the themes and contract sheets.
 */
export function DesignPanels({
  panels,
  designStore,
  signatureContext,
  isContract,
  coverImage,
  coverSettings,
  onCoverSettingsChange,
  documentId,
  organizationId,
  draftParties,
  onPartiesChange,
}: DesignPanelsProps) {
  const t = useTranslations("editor");
  const { sidePanel, isDesignMode, isCoverMode, isWide } = panels;
  const close = () => panels.setSidePanel(null);
  const onOpenChange = (open: boolean) => !open && close();

  const designPanel = (
    tab: DesignTab,
    onTabChange: (tab: DesignTab) => void,
    tabs?: DesignTab[],
  ) => (
    <DesignPanel
      designStore={designStore}
      tab={tab}
      onTabChange={onTabChange}
      tabs={tabs}
      signatureContext={signatureContext}
    />
  );
  const coverPanelProps = (image: string) => ({
    coverImage: image,
    settings: coverSettings,
    onSettingsChange: onCoverSettingsChange,
  });

  return (
    <>
      {/* Design panels in the page margins (xl and up): the paper stays put. */}
      {isDesignMode && isWide && (
        <>
          <aside className={cn(DESIGN_ASIDE, "right-[calc(50%+23.5rem)]")}>
            <SidePanelFrame
              title={t("paper")}
              closeLabel={t("exitDesign")}
              onClose={close}
            >
              {designPanel(
                panels.paperTab,
                panels.setPaperTab,
                isContract ? CONTRACT_PAPER_TABS : PAPER_TABS,
              )}
            </SidePanelFrame>
          </aside>
          <aside className={cn(DESIGN_ASIDE, "left-[calc(50%+23.5rem)]")}>
            <SidePanelFrame
              title={t("parts")}
              closeLabel={t("exitDesign")}
              onClose={close}
            >
              {designPanel(
                panels.partsTab,
                panels.setPartsTab,
                isContract ? CONTRACT_PARTS_TABS : PARTS_TABS,
              )}
            </SidePanelFrame>
          </aside>
        </>
      )}

      {/* Cover panels: framing on the left, look on the right (xl and up). */}
      {isCoverMode && isWide && coverImage && (
        <>
          <aside className={cn(DESIGN_ASIDE, "right-[calc(50%+23.5rem)]")}>
            <SidePanelFrame title={t("coverFrame")} onClose={close}>
              <CoverFramePanel {...coverPanelProps(coverImage)} />
            </SidePanelFrame>
          </aside>
          <aside className={cn(DESIGN_ASIDE, "left-[calc(50%+23.5rem)]")}>
            <SidePanelFrame title={t("coverLook")} onClose={close}>
              <CoverLookPanel {...coverPanelProps(coverImage)} />
            </SidePanelFrame>
          </aside>
        </>
      )}

      <Sheet open={isCoverMode && !isWide} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          className="data-[side=bottom]:h-[75dvh] p-0"
        >
          <SheetTitle className="sr-only">{t("coverLook")}</SheetTitle>
          {coverImage && (
            <div className="h-full overflow-y-auto pt-10">
              <CoverFramePanel {...coverPanelProps(coverImage)} />
              <CoverLookPanel {...coverPanelProps(coverImage)} />
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* Themes: right sheet over the page, as before the side tabs. */}
      <Sheet open={sidePanel === "themes"} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="p-0">
          <TemplatePicker
            designStore={designStore}
            onClose={close}
            plainPaper={isContract}
          />
        </SheetContent>
      </Sheet>

      <Sheet open={sidePanel === "contract"} onOpenChange={onOpenChange}>
        <SheetContent side="right" className="p-0" showCloseButton={false}>
          <SheetTitle className="sr-only">{t("contractPanel")}</SheetTitle>
          <SidePanelFrame title={t("contractPanel")} onClose={close}>
            {documentId ? (
              <ContractFieldsPanel
                documentId={documentId}
                organizationId={organizationId}
                draftParties={draftParties}
                onPartiesChange={onPartiesChange}
              />
            ) : (
              <p className="p-4 text-sm text-muted-foreground">
                {t("contractSaveFirst")}
              </p>
            )}
          </SidePanelFrame>
        </SheetContent>
      </Sheet>

      <Sheet open={isDesignMode && !isWide} onOpenChange={onOpenChange}>
        <SheetContent
          side="bottom"
          className="data-[side=bottom]:h-[75dvh] p-0"
        >
          <SheetTitle className="sr-only">Design</SheetTitle>
          <div className="h-full overflow-y-auto pt-10">
            {designPanel(
              panels.activeTab,
              panels.setActiveTab,
              isContract
                ? [...CONTRACT_PAPER_TABS, ...CONTRACT_PARTS_TABS]
                : undefined,
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
