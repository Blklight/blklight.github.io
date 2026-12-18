import { useTranslations } from "next-intl";
import type { DesignTab } from "@/components/escrever/design/sidebar";
import { SURFACE_TABS } from "./design-config";
import type { EditorPanels } from "./use-editor-panels";

/** The paper itself (color, texture, grain): the background of design mode. */
export function EditPaperButton({ panels }: { panels: EditorPanels }) {
  const t = useTranslations("editor");
  const current: DesignTab = panels.isWide ? panels.paperTab : panels.activeTab;
  return (
    <button
      type="button"
      aria-label={t("editPaper")}
      // Keep the paper tab already open (texture, grain) instead of jumping back to colors.
      onClick={() =>
        panels.pickRegion(SURFACE_TABS.includes(current) ? current : "colors")
      }
      className="absolute inset-0 z-0 cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-current"
    />
  );
}
