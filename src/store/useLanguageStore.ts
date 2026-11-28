import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type Language = "pt-br" | "en-us" | "es-419";

export const LANGUAGES: Language[] = ["pt-br", "en-us", "es-419"];

// Each language named in itself, so a reader finds theirs whatever the UI is in.
export const LANGUAGE_NAMES: Record<Language, string> = {
  "pt-br": "Português",
  "en-us": "English",
  "es-419": "Español",
};

interface LanguageState {
  language: Language;
  setLanguage: (language: Language) => void;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: "pt-br",
      setLanguage: (language) => set({ language }),
    }),
    {
      name: "lang-storage",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
