import { type Language, useLanguageStore } from "@/store/useLanguageStore";
import enUs from "./messages/en-us.json";
import ptBr from "./messages/pt-br.json";

// Typed against pt-br: a locale missing here, or a file missing a key, fails typecheck. See docs/I18N.md.
export const MESSAGES: Record<Language, typeof ptBr> = {
  "pt-br": ptBr,
  "en-us": enUs,
};

/** Messages of the chosen language, for code outside React (stores) that names data it creates. */
export const activeMessages = () =>
  MESSAGES[useLanguageStore.getState().language] ?? ptBr;
