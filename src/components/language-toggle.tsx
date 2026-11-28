"use client";

import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { LANGUAGES, useLanguageStore } from "@/store/useLanguageStore";

/** PT / EN switch for visitors; signed-in users pick it in the account menu or ⌘K. */
export const LanguageToggle = ({ className }: { className?: string }) => {
  const t = useTranslations("language");
  const language = useLocale();
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  return (
    <fieldset
      aria-label={t("label")}
      className={cn("flex items-center font-mono text-xs", className)}
    >
      {LANGUAGES.map((lang, i) => {
        const active = language === lang;
        return (
          <span key={lang} className="flex items-center">
            {i > 0 && (
              <span aria-hidden className="text-muted-foreground">
                /
              </span>
            )}
            <button
              type="button"
              aria-pressed={active}
              aria-label={t(lang)}
              title={t(lang)}
              lang={lang}
              onClick={() => setLanguage(lang)}
              className={cn(
                "h-10 rounded-xs px-1.5 uppercase outline-none cursor-pointer focus-visible:outline-2 focus-visible:outline-foreground",
                active
                  ? "font-bold text-foreground underline underline-offset-4"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {lang.slice(0, 2)}
            </button>
          </span>
        );
      })}
    </fieldset>
  );
};
