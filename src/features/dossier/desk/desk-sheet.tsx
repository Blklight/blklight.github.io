"use client";

import { MessageSquareText } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ComponentProps } from "react";
import { DESK_PAPER } from "@/components/binding/desk-paper";
import { DossierStamp } from "@/components/dossier/dossier-stamp";
import { typeKey } from "@/components/feed/cards/card-theme";
import { cn } from "@/lib/utils";
import { type DeskItem, isPublished, pad, STAMP_TONE } from "./types";

export const SHEET_BOX = "h-48 w-full sm:w-36";

/** A sheet in miniature: letterhead, number, title, kind and the author's sticker. */
export function DeskSheet({
  item,
  number,
  className,
  ...props
}: { item: DeskItem; number: number } & ComponentProps<"button">) {
  const t = useTranslations("trailDesk");
  const ts = useTranslations("trail.stamps");
  const tk = useTranslations("kinds");
  const { title } = item.document;
  const kind = tk(`${typeKey(item.document.typeName)}.label`);
  const toWrite = !isPublished(item);
  const stamp = item.stamp ? ts(item.stamp) : undefined;
  return (
    <button
      type="button"
      aria-label={[
        `${pad(number)} ${title}`,
        kind,
        toWrite && t("toWrite"),
        stamp,
        item.introText && t("hasIntro"),
      ]
        .filter(Boolean)
        .join(", ")}
      className={cn(
        "background-texture relative flex cursor-grab flex-col p-3 text-left transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground active:cursor-grabbing motion-reduce:transition-none",
        SHEET_BOX,
        toWrite
          ? "border border-dashed border-foreground/60 text-foreground"
          : cn(
              DESK_PAPER,
              "border border-foreground/15 shadow-[0_6px_14px_-8px_rgb(0_0_0/0.5)]",
            ),
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "h-5 w-full shrink-0",
          toWrite ? "border border-dashed border-current/40" : "bg-current",
        )}
      />
      {stamp && item.stamp && (
        <DossierStamp
          stamp={{ label: stamp, tone: STAMP_TONE[item.stamp] }}
          className="absolute -top-3 -right-3 w-20"
          rotate={6}
        />
      )}
      <span className="mt-3 font-mono text-[0.62rem] tracking-[0.15em] opacity-65">
        {pad(number)}
      </span>
      <span className="mt-1 line-clamp-4 text-sm font-semibold leading-snug wrap-anywhere">
        {title}
      </span>
      <span className="mt-auto flex items-end justify-between gap-2 font-mono text-[0.6rem] uppercase tracking-[0.12em]">
        <span className="opacity-70">{toWrite ? t("toWrite") : kind}</span>
        {item.introText && (
          <MessageSquareText aria-hidden className="size-3.5 shrink-0" />
        )}
      </span>
    </button>
  );
}
