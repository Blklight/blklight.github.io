"use client";

import { ArrowDown, ArrowUp, Check, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { type DeskActions, type DeskSection, pad, TAB_COLORS } from "./types";

const EAR =
  "inline-flex min-h-9 max-w-full items-center gap-3 px-4 pr-8 font-mono text-xs uppercase tracking-[0.14em] text-[oklch(0.18_0_0)] background-texture [clip-path:polygon(0_0,calc(100%-1.1rem)_0,100%_100%,0_100%)]";

/** A tab's ear on top of its strip. It opens what can be done to the tab: name, color, place, removal. */
export function StripLabel({
  section,
  index,
  last,
  actions,
}: {
  section: DeskSection;
  index: number;
  last: boolean;
  actions: DeskActions;
}) {
  const t = useTranslations("trailDesk");
  const [title, setTitle] = useState(section.title);
  const commit = () => {
    const next = title.trim();
    if (!next) setTitle(section.title);
    else if (next !== section.title)
      actions.updateSection(section.id, { title: next });
  };
  return (
    <Popover onOpenChange={(open) => !open && commit()}>
      <PopoverTrigger
        aria-label={t("editTab", { title: section.title })}
        className={cn(
          EAR,
          "hover:brightness-105 focus-visible:underline focus-visible:decoration-2 focus-visible:underline-offset-4 focus-visible:outline-none",
        )}
        style={{ backgroundColor: section.color ?? "var(--muted)" }}
      >
        <span className="opacity-70">{pad(index + 1)}</span>
        <span className="truncate font-bold">{section.title}</span>
      </PopoverTrigger>
      <PopoverContent align="start" className="rounded-xs">
        <PopoverTitle className="sr-only">
          {t("editTab", { title: section.title })}
        </PopoverTitle>
        <Input
          aria-label={t("tabTitle")}
          value={title}
          maxLength={80}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
        />
        <div className="flex flex-wrap gap-2">
          {TAB_COLORS.map((color, i) => (
            <button
              key={color}
              type="button"
              aria-label={t("color", { n: i + 1 })}
              aria-pressed={section.color === color}
              onClick={() => actions.updateSection(section.id, { color })}
              className="grid size-7 place-items-center text-[oklch(0.18_0_0)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              style={{ backgroundColor: color }}
            >
              {section.color === color && (
                <Check aria-hidden className="size-4" />
              )}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={index === 0}
            onClick={() => actions.moveSection(section.id, -1)}
          >
            <ArrowUp aria-hidden />
            {t("tabUp")}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={last}
            onClick={() => actions.moveSection(section.id, 1)}
          >
            <ArrowDown aria-hidden />
            {t("tabDown")}
          </Button>
        </div>
        <div className="border-t border-border pt-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => actions.removeSection(section.id)}
          >
            <Trash2 aria-hidden />
            {t("tabRemove")}
          </Button>
          <p className="mt-1 px-2 text-xs text-muted-foreground">
            {t("tabRemoveHint")}
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** The loose sheets' strip: same ear, no color, nothing to edit. */
export function LooseLabel() {
  const t = useTranslations("trailDesk");
  return <p className={cn(EAR, "bg-muted text-foreground")}>{t("loose")}</p>;
}
