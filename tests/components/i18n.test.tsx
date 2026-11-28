import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createTranslator } from "next-intl";
import { beforeEach, describe, expect, it } from "vitest";
import { AuthLinks } from "@/components/auth-links";
import { I18nProvider } from "@/components/i18n-provider";
import { LanguageToggle } from "@/components/language-toggle";
import { MESSAGES } from "@/i18n/active-messages";
import enUs from "@/i18n/messages/en-us.json";
import ptBr from "@/i18n/messages/pt-br.json";
import { LANGUAGES, useLanguageStore } from "@/store/useLanguageStore";

const keys = (o: object, prefix = ""): string[] =>
  Object.entries(o).flatMap(([k, v]) =>
    typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );

describe("i18n", () => {
  beforeEach(() => useLanguageStore.setState({ language: "pt-br" }));

  it("has the same keys in every locale", () => {
    const base = keys(ptBr).sort();
    for (const messages of Object.values(MESSAGES)) {
      expect(keys(messages).sort()).toEqual(base);
    }
  });

  it("parses every message in every locale", () => {
    const invalid: string[] = [];
    for (const locale of LANGUAGES) {
      const messages = MESSAGES[locale];
      const t = createTranslator({
        locale,
        messages,
        onError: (error) => {
          if (error.code === "INVALID_MESSAGE") invalid.push(error.message);
        },
      });
      for (const key of keys(messages)) t(key as never);
    }
    expect(invalid).toEqual([]);
  });

  it("formats ICU messages, keeping literal letterhead markers", () => {
    const t = createTranslator({ locale: "en-us", messages: enUs });
    expect(t("letterhead.publisherHint")).toContain("{{publicador}}");
    expect(t("onboarding.selectedCount", { count: 2 })).toBe("2 apps selected");
    const pt = createTranslator({ locale: "pt-br", messages: ptBr });
    expect(pt("onboarding.selectedCount", { count: 1 })).toBe(
      "1 app selecionado",
    );
  });

  it("switches shell text when the language changes", () => {
    render(
      <I18nProvider>
        <AuthLinks />
      </I18nProvider>,
    );
    expect(screen.getByRole("link", { name: "Entrar" })).toBeInTheDocument();
    act(() => useLanguageStore.getState().setLanguage("en-us"));
    expect(screen.getByRole("link", { name: "Sign in" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Create account" }),
    ).toBeInTheDocument();
  });

  it("lets visitors pick any language from the menu", async () => {
    const user = userEvent.setup();
    render(
      <I18nProvider>
        <LanguageToggle />
        <AuthLinks />
      </I18nProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Idioma: Português" }));
    await user.click(
      await screen.findByRole("menuitemradio", { name: /Español/ }),
    );
    expect(useLanguageStore.getState().language).toBe("es-419");
    expect(
      screen.getByRole("link", { name: "Iniciar sesión" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Idioma: Español" }),
    ).toBeInTheDocument();
  });

  it("retitles the tab for pre-rendered pt-br metadata", async () => {
    document.title = ptBr.meta.authTitle;
    render(<I18nProvider>{null}</I18nProvider>);
    act(() => useLanguageStore.getState().setLanguage("en-us"));
    expect(document.title).toBe(enUs.meta.authTitle);
    document.title = ptBr.meta.profileNotFound;
    await waitFor(() => expect(document.title).toBe(enUs.meta.profileNotFound));
    document.title = "Meu documento";
    act(() => useLanguageStore.getState().setLanguage("pt-br"));
    expect(document.title).toBe("Meu documento");
  });
});
