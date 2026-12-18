import { useCallback, useEffect, useState } from "react";
import type { DesignTab } from "@/components/escrever/design/sidebar";
import type { SidePanel } from "@/components/escrever/side-panel";
import { useEditorOverlaysStore } from "@/store/useEditorOverlaysStore";
import { PAPER_TABS, useIsWide } from "./design-config";

/** Which side panel is open (themes, design, cover, contract) and the design tabs. */
export function useEditorPanels({
  isContract,
  hasCover,
}: {
  isContract: boolean;
  hasCover: boolean;
}) {
  const [sidePanel, setSidePanel] = useState<SidePanel | null>(null);
  const [activeTab, setActiveTab] = useState<DesignTab>(
    isContract ? "font" : "colors",
  );
  // Wide screens split design controls: paper on the left, parts on the right.
  const [paperTab, setPaperTab] = useState<DesignTab>(
    isContract ? "font" : "colors",
  );
  const [partsTab, setPartsTab] = useState<DesignTab>("letterhead");
  const isDesignMode = sidePanel === "design";
  const isCoverMode = sidePanel === "cover" && hasCover && !isContract;
  const isWide = useIsWide();

  const toggleSidePanel = useCallback(
    (panel: SidePanel) =>
      setSidePanel((current) => (current === panel ? null : panel)),
    [],
  );
  const pickRegion = useCallback((tab: DesignTab) => {
    setActiveTab(tab);
    if (PAPER_TABS.includes(tab)) setPaperTab(tab);
    else setPartsTab(tab);
    setSidePanel("design");
  }, []);

  // Step the global navbar out of the way while the themes or contract sheet, the design
  // bottom sheet (narrow screens) is open (they render at z-50; the navbar is z-99).
  useEffect(() => {
    const open =
      sidePanel === "themes" ||
      sidePanel === "contract" ||
      (sidePanel === "exercises" && !isWide) ||
      ((isDesignMode || isCoverMode) && !isWide);
    useEditorOverlaysStore.getState().setOverlaysOpen(open);
    return () => {
      useEditorOverlaysStore.getState().setOverlaysOpen(false);
    };
  }, [sidePanel, isDesignMode, isCoverMode, isWide]);

  useEffect(() => {
    // The exercises panel takes its own Escape: it may have unsaved changes.
    if (!sidePanel || sidePanel === "exercises") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSidePanel(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidePanel]);

  return {
    sidePanel,
    setSidePanel,
    toggleSidePanel,
    activeTab,
    setActiveTab,
    paperTab,
    setPaperTab,
    partsTab,
    setPartsTab,
    pickRegion,
    isDesignMode,
    isCoverMode,
    isWide,
  };
}

export type EditorPanels = ReturnType<typeof useEditorPanels>;
