"use client";

import { Type } from "lucide-react";
import { useTranslations } from "next-intl";
import { FONT_OPTIONS } from "@/components/document/constants";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNotebookFont } from "@/features/notebook/use-notebook-font";
import { cn } from "@/lib/utils";

/** Changes the typeface of every page of the notebook, on this device. */
export function FontMenu({ className }: { className?: string }) {
  const t = useTranslations("notebook.page");
  const { font, setFont } = useNotebookFont();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("font", { name: font.name })}
        title={t("fontHint")}
        className={className}
      >
        <Type aria-hidden className="size-3" />
        {t("fontShort")}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 rounded-xs">
        <DropdownMenuRadioGroup value={font.id} onValueChange={setFont}>
          {FONT_OPTIONS.map((option) => (
            <DropdownMenuRadioItem
              key={option.id}
              value={option.id}
              className={cn("text-base", option.family)}
            >
              {option.name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
