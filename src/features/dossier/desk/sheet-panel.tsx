"use client";

import { ArrowLeft, ArrowRight, PenLine } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { DossierStamp } from "@/components/dossier/dossier-stamp";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import type { TrailFull } from "../api";
import { groupItems, stepItem } from "../trail-order";
import {
  type DeskActions,
  type DeskItem,
  isPublished,
  pad,
  STAMP_TONE,
  TRAIL_STAMPS,
} from "./types";

const LABEL =
  "mb-2 block font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground";
const LOOSE = "_loose";

/** A sheet's details: the trail's note on it, its sticker, its place, and the way to its text. */
export function SheetPanel({
  trail,
  item,
  number,
  actions,
  onClose,
}: {
  trail: TrailFull;
  item?: DeskItem;
  number: number;
  actions: DeskActions;
  onClose: () => void;
}) {
  const mobile = useIsMobile();
  // Kept while the panel slides out, when the sheet is no longer selected.
  const [last, setLast] = useState({ item, number });
  if (item && (item !== last.item || number !== last.number))
    setLast({ item, number });
  return (
    <Sheet open={!!item} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side={mobile ? "bottom" : "right"}
        className="overflow-y-auto data-[side=bottom]:max-h-[85dvh] data-[side=right]:top-[4.125rem]! data-[side=right]:h-auto!"
      >
        {last.item && (
          <Details
            key={last.item.id}
            trail={trail}
            item={last.item}
            number={last.number}
            actions={actions}
            onClose={onClose}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}

function Details({
  trail,
  item,
  number,
  actions,
  onClose,
}: {
  trail: TrailFull;
  item: DeskItem;
  number: number;
  actions: DeskActions;
  onClose: () => void;
}) {
  const t = useTranslations("trailDesk");
  const ts = useTranslations("trail.stamps");
  const [intro, setIntro] = useState(item.introText ?? "");
  const groups = groupItems(trail.sections, trail.items);
  const tabs: Record<string, string> = {
    ...Object.fromEntries(
      [...trail.sections]
        .sort((a, b) => a.position - b.position)
        .map((s) => [s.id, s.title]),
    ),
    [LOOSE]: t("loose"),
  };
  const published = isPublished(item);
  const step = (by: -1 | 1) => {
    const to = stepItem(groups, item.id, by);
    if (to) actions.place(item.id, to.sectionId, to.index);
  };

  return (
    <>
      <SheetHeader className="pr-12">
        <SheetDescription className="font-mono text-xs uppercase tracking-[0.15em]">
          {pad(number)} · {t(published ? "published" : "toWrite")}
        </SheetDescription>
        <SheetTitle className="text-xl leading-tight">
          {item.document.title}
        </SheetTitle>
      </SheetHeader>
      <div className="flex flex-col gap-6 px-4 pb-6">
        <Link
          href={`/edit/${item.document.id}`}
          className={cn(
            buttonVariants({ variant: published ? "outline" : "default" }),
            "h-11 rounded-xs",
          )}
        >
          <PenLine aria-hidden />
          {t(published ? "editDocument" : "write")}
        </Link>

        <div>
          <label htmlFor="sheet-intro" className={LABEL}>
            {t("intro")}
          </label>
          <Textarea
            id="sheet-intro"
            rows={4}
            value={intro}
            maxLength={1000}
            placeholder={t("introPlaceholder")}
            onChange={(e) => {
              setIntro(e.target.value);
              actions.updateItem(item.id, {
                introText: e.target.value.trim() || null,
              });
            }}
          />
        </div>

        <fieldset>
          <legend className={LABEL}>{t("stamp")}</legend>
          <div className="grid grid-cols-2 gap-2">
            {TRAIL_STAMPS.map((stamp) => (
              <button
                key={stamp}
                type="button"
                aria-label={ts(stamp)}
                aria-pressed={item.stamp === stamp}
                onClick={() =>
                  actions.updateItem(item.id, {
                    stamp: item.stamp === stamp ? null : stamp,
                  })
                }
                className={cn(
                  "grid place-items-center border border-border py-3 hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                  item.stamp === stamp && "border-foreground bg-muted",
                )}
              >
                <DossierStamp
                  stamp={{ label: ts(stamp), tone: STAMP_TONE[stamp] }}
                  rotate={0}
                />
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">{t("stampHint")}</p>
        </fieldset>

        <div>
          <span className={LABEL}>{t("tab")}</span>
          <Select
            items={tabs}
            value={item.sectionId ?? LOOSE}
            onValueChange={(value) => {
              const id = value === LOOSE ? null : (value as string);
              const group = groups.find((g) => g.sectionId === id);
              actions.place(item.id, id, group?.items.length ?? 0);
            }}
          >
            <SelectTrigger aria-label={t("tab")} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {Object.entries(tabs).map(([id, title]) => (
                <SelectItem key={id} value={id}>
                  {title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-10"
              disabled={!stepItem(groups, item.id, -1)}
              onClick={() => step(-1)}
            >
              <ArrowLeft aria-hidden />
              {t("before")}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-10"
              disabled={!stepItem(groups, item.id, 1)}
              onClick={() => step(1)}
            >
              {t("after")}
              <ArrowRight aria-hidden />
            </Button>
          </div>
        </div>

        <div className="border-t border-border pt-4">
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              onClose();
              actions.removeItem(item.id);
            }}
          >
            {t("takeOut")}
          </Button>
          <p className="px-2.5 text-xs text-muted-foreground">
            {t("takeOutHint")}
          </p>
        </div>
      </div>
    </>
  );
}
