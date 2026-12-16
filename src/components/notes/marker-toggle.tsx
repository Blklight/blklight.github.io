"use client";

import { Highlighter } from "lucide-react";
import { useTranslations } from "next-intl";
import { useNotesStore } from "@/features/notes/store";
import { cn } from "@/lib/utils";

/** The reader toolbar's button look, shared with the like/save/share buttons. */
export const toolbarButton =
  "flex items-center gap-2 border border-foreground bg-background px-3 py-1.5 font-mono text-[0.68rem] uppercase tracking-widest shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Turns the highlighter on and off; while on, selecting text offers to mark it. */
export function MarkerToggle({ color }: { color?: string }) {
  const t = useTranslations("notes");
  const marking = useNotesStore((s) => s.marking);
  const setMarking = useNotesStore((s) => s.setMarking);
  return (
    <button
      type="button"
      aria-pressed={marking}
      aria-label={t("marker")}
      onClick={() => setMarking(!marking)}
      title={t("markerHint")}
      className={cn(toolbarButton, marking && "bg-foreground text-background")}
    >
      <Highlighter className="size-3.5" aria-hidden />
      <span className="hidden sm:inline">{t("marker")}</span>
      <span
        aria-hidden
        className="size-2.5 border border-current"
        style={{ background: marking ? color : undefined }}
      />
    </button>
  );
}
