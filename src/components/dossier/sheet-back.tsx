"use client";

import { useTranslations } from "next-intl";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import { PAPER_GRAINS } from "./blklight-paper";
import { DossierStamp } from "./dossier-stamp";

/**
 * The other side of a sheet, seen once it is turned: nearly blank paper with
 * the document's number and title at the foot. The whole page turns it back.
 */
export function SheetBack({
  index,
  title,
  read,
  onBack,
}: {
  index: number;
  title: string;
  read: boolean;
  onBack: () => void;
}) {
  const t = useTranslations("trail");
  const number = String(index + 1).padStart(2, "0");
  return (
    <PaperSurface
      paperColors={null}
      paperTexture={{ type: "none", opacity: 0 }}
      textureStyle={{}}
      grains={PAPER_GRAINS}
      className="h-full border-foreground/15 bg-card text-foreground"
      contentClassName="h-full"
    >
      <button
        type="button"
        onClick={onBack}
        aria-label={t("backToSheet", { number, title })}
        className="group relative flex size-full flex-col justify-end p-10 text-left focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring"
      >
        {/* The fold's shade, on the spine's side. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_left,rgb(0_0_0/0.14),transparent_14%)]"
        />
        <span className="flex items-end justify-between gap-6 font-mono text-[0.68rem] uppercase tracking-widest text-muted-foreground">
          <span className="flex min-w-0 gap-3">
            <span>{number}</span>
            <span className="line-clamp-2 group-hover:underline">{title}</span>
          </span>
          {read && (
            <DossierStamp
              stamp={{ label: t("read"), tone: "neutral" }}
              foot={t("doc", { number })}
              rotate={-4}
            />
          )}
        </span>
      </button>
    </PaperSurface>
  );
}
