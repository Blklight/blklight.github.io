"use client";

import { Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  LANGUAGE_NAMES,
  LANGUAGES,
  type Language,
  useLanguageStore,
} from "@/store/useLanguageStore";

/** Language menu for visitors; signed-in users pick it in the account menu or ⌘K. */
export const LanguageToggle = ({ className }: { className?: string }) => {
  const t = useTranslations("language");
  const language = useLocale();
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={`${t("label")}: ${LANGUAGE_NAMES[language]}`}
        className={cn(
          "flex h-10 cursor-pointer items-center gap-1.5 rounded-xs px-2.5 font-mono text-xs uppercase text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground",
          className,
        )}
      >
        <Languages aria-hidden className="size-4" />
        {language.slice(0, 2)}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-auto min-w-40 rounded-xs border-foreground"
      >
        <DropdownMenuRadioGroup
          value={language}
          onValueChange={(value) => setLanguage(value as Language)}
        >
          {LANGUAGES.map((lang) => (
            <DropdownMenuRadioItem
              key={lang}
              value={lang}
              lang={lang}
              className="cursor-pointer rounded-xs"
            >
              {LANGUAGE_NAMES[lang]}
              <span className="ml-auto pl-4 font-mono text-[0.65rem] uppercase text-muted-foreground">
                {lang}
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
