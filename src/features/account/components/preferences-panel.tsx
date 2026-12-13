"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { THEMES } from "@/components/profile-menu";
import { cn } from "@/lib/utils";
import {
  LANGUAGE_NAMES,
  LANGUAGES,
  useLanguageStore,
} from "@/store/useLanguageStore";
import {
  AccountHeading,
  SettingsSection,
  SettingsSheet,
} from "./account-shell";

const OPTION =
  "flex cursor-pointer items-center gap-2 rounded-xs border px-3 py-2 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-foreground";

export function PreferencesPanel() {
  const t = useTranslations("account");
  const tTheme = useTranslations("theme");
  const tLanguage = useTranslations("language");
  const { theme, setTheme } = useTheme();
  const language = useLocale();
  const setLanguage = useLanguageStore((s) => s.setLanguage);

  return (
    <>
      <AccountHeading
        title={t("preferencesTitle")}
        lead={t("preferencesLead")}
      />
      <SettingsSheet label={t("preferencesTitle")}>
        <SettingsSection title={tTheme("label")}>
          <fieldset className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <legend className="sr-only">{tTheme("label")}</legend>
            {THEMES.map(({ value, icon: Icon }) => (
              <label
                key={value}
                className="group flex cursor-pointer flex-col gap-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-foreground"
              >
                <input
                  type="radio"
                  name="theme"
                  value={value}
                  checked={theme === value}
                  onChange={() => setTheme(value)}
                  className="sr-only"
                />
                <ThemeThumb value={value} active={theme === value} />
                <span
                  className={cn(
                    "flex items-center gap-1.5 text-sm",
                    theme === value
                      ? "font-medium text-foreground"
                      : "text-muted-foreground group-hover:text-foreground",
                  )}
                >
                  <Icon className="size-3.5" aria-hidden />
                  {tTheme(value)}
                </span>
              </label>
            ))}
          </fieldset>
        </SettingsSection>
        <SettingsSection title={tLanguage("label")}>
          <fieldset className="flex flex-wrap gap-2">
            <legend className="sr-only">{tLanguage("label")}</legend>
            {LANGUAGES.map((lang) => (
              <label
                key={lang}
                lang={lang}
                className={cn(
                  OPTION,
                  language === lang
                    ? "border-foreground bg-foreground text-background"
                    : "border-border hover:border-foreground",
                )}
              >
                <input
                  type="radio"
                  name="language"
                  value={lang}
                  checked={language === lang}
                  onChange={() => setLanguage(lang)}
                  className="sr-only"
                />
                {LANGUAGE_NAMES[lang]}
              </label>
            ))}
          </fieldset>
        </SettingsSection>
        <SettingsSection title={t("appsTitle")} lead={t("appsLead")}>
          <Link
            href="/account/apps"
            className="flex items-center justify-between border border-border px-4 py-3 text-sm hover:border-foreground"
          >
            {t("manageApps")}
            <ArrowRight className="size-4" />
          </Link>
        </SettingsSection>
      </SettingsSheet>
    </>
  );
}

const PAGE: Record<string, string> = {
  light: "bg-light text-neutral-900",
  dark: "bg-dark text-neutral-100",
  book: "bg-sepia text-amber-950",
};

/** A tiny page in the theme's own paper and ink; "system" is half light, half dark. */
function ThemeThumb({ value, active }: { value: string; active: boolean }) {
  const page = (tone: string, className?: string) => (
    <div className={cn("flex flex-col gap-1.5 p-3", PAGE[tone], className)}>
      <span className="h-1.5 w-1/2 bg-current" />
      <span className="h-1 w-full bg-current opacity-40" />
      <span className="h-1 w-4/5 bg-current opacity-40" />
      <span className="h-1 w-3/5 bg-current opacity-40" />
    </div>
  );
  return (
    <div
      aria-hidden
      className={cn(
        "grid h-20 overflow-hidden rounded-xs border-2",
        active
          ? "border-foreground"
          : "border-border group-hover:border-foreground/50",
        value === "system" && "grid-cols-2",
      )}
    >
      {value === "system" ? (
        <>
          {page("light")}
          {page("dark")}
        </>
      ) : (
        page(value)
      )}
    </div>
  );
}
