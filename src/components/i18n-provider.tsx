"use client";
import { NextIntlClientProvider } from "next-intl";
import { useEffect, useSyncExternalStore } from "react";
import enUs from "@/i18n/messages/en-us.json";
import ptBr from "@/i18n/messages/pt-br.json";
import { type Language, useLanguageStore } from "@/store/useLanguageStore";

const MESSAGES = { "pt-br": ptBr, "en-us": enUs };

const subscribe = (cb: () => void) =>
  useLanguageStore.persist.onFinishHydration(cb);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const stored = useLanguageStore((s) => s.language);
  // Pre-render is always pt-br; use the persisted choice only once hydrated, so the first client render matches the HTML.
  const hydrated = useSyncExternalStore(
    subscribe,
    () => useLanguageStore.persist.hasHydrated(),
    () => false,
  );
  const locale = hydrated ? stored : "pt-br";
  return (
    <NextIntlClientProvider
      locale={locale}
      messages={MESSAGES[locale]}
      timeZone="America/Sao_Paulo"
    >
      <LocalizedTitle locale={locale} />
      {children}
    </NextIntlClientProvider>
  );
}

type MetaKey = keyof typeof ptBr.meta;

// A tab title in any language, mapped back to its meta key.
const TITLE_KEYS = new Map<string, MetaKey>(
  Object.values(MESSAGES).flatMap((m) =>
    Object.entries(m.meta).map(([key, value]) => [value, key as MetaKey]),
  ),
);

/** Metadata is pre-rendered in pt-br; retitle the tab when Next (re)writes <title>. */
function LocalizedTitle({ locale }: { locale: Language }) {
  useEffect(() => {
    const sync = () => {
      const key = TITLE_KEYS.get(document.title);
      const next = key && MESSAGES[locale].meta[key];
      if (next && next !== document.title) document.title = next;
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, [locale]);
  return null;
}
