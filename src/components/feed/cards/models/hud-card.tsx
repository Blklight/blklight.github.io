"use client";

import { useTranslations } from "next-intl";
import { PrintLayer } from "@/components/image-filters/print";
import { cn } from "@/lib/utils";
import { cardLook } from "../card-look";
import {
  CARD_TITLE,
  CardMeta,
  CardTitle,
  cardFont,
  TypeTab,
  useFormatDate,
} from "../parts";
import { type CardProps, Shell } from "../shell";

const Plus = ({ className }: { className: string }) => (
  <span aria-hidden className={cn("absolute size-3", className)}>
    <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current" />
    <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
  </span>
);

/** Instrument readout: the cover as a scan with corner telemetry, the title huge beneath. */
export function HudCard({ data }: CardProps) {
  const t = useTranslations("feedCard");
  const formatDate = useFormatDate();
  const look = cardLook(data.style);
  const print = data.coverImageUrl && look.print(data.coverImageUrl);
  return (
    <Shell
      card="hud"
      className="border-2 border-foreground bg-card text-card-foreground"
    >
      <div className="flex h-full flex-col">
        <div className="relative min-h-80 flex-1 overflow-hidden bg-dark text-light">
          {data.coverImageUrl && (
            // biome-ignore lint/performance/noImgElement: covers come from arbitrary hosts; next/image needs a domain allowlist
            <img
              src={data.coverImageUrl}
              alt=""
              loading="lazy"
              decoding="async"
              style={{ ...look.imageStyle, filter: look.filter() }}
              className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover/card:scale-105 motion-reduce:transition-none"
            />
          )}
          {print && <PrintLayer {...print} />}
          {/* The readout is white: keep it legible over a pale cover. */}
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-dark/85 to-transparent"
          />
          <div className="relative flex h-full flex-col justify-between p-6 font-mono text-[0.65rem] uppercase tracking-wider [text-shadow:0_1px_2px_rgb(0_0_0/0.8)]">
            <div className="flex justify-between gap-3">
              <TypeTab
                type={data.typeName}
                inset
                className="static self-start text-shadow-none"
              />
              <span className="text-right">
                {formatDate(data.publishedAt)}
                <br />
                {t("statusActive")}
              </span>
            </div>
            {/* <div className="flex items-end justify-between gap-3">
              <span className="w-full">
                <span className="mt-1 block h-1.5 bg-light/30">
                  <span
                    className="block h-full bg-light"
                    style={{ width: `${Math.min(100, data.likesCount)}%` }}
                  />
                </span>
              </span>
            </div> */}
          </div>
          <Plus className="left-2 top-2" />
          <Plus className="right-2 top-2" />
          <Plus className="bottom-2 left-2" />
          <Plus className="bottom-2 right-2" />
        </div>
        <div className="flex flex-col gap-2 p-4">
          <CardTitle
            doc={data}
            className={cn(
              "font-black uppercase leading-[0.9] tracking-tighter",
              CARD_TITLE,
              cardFont(data),
            )}
          />
          <CardMeta doc={data} muted="text-muted-foreground" />
        </div>
      </div>
    </Shell>
  );
}
