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
import { AccountHeading, SettingsSection } from "./account-shell";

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
      <SettingsSection title={tTheme("label")}>
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">{tTheme("label")}</legend>
          {THEMES.map(({ value, icon: Icon }) => (
            <label
              key={value}
              className={cn(
                OPTION,
                theme === value
                  ? "border-foreground bg-foreground text-background"
                  : "border-border hover:border-foreground",
              )}
            >
              <input
                type="radio"
                name="theme"
                value={value}
                checked={theme === value}
                onChange={() => setTheme(value)}
                className="sr-only"
              />
              <Icon className="size-4" aria-hidden />
              {tTheme(value)}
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
    </>
  );
}
