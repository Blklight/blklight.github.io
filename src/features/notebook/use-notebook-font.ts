import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { FONT_OPTIONS } from "@/components/document/constants";

/** The typeface the person reads and writes their notebook in: a way of seeing it, kept on this device only. */
const useStore = create<{ font: string; setFont: (font: string) => void }>()(
  persist((set) => ({ font: "serif", setFont: (font) => set({ font }) }), {
    name: "notebook-font",
    storage: createJSONStorage(() => localStorage),
  }),
);

const SERIF = FONT_OPTIONS.find((f) => f.id === "serif") ?? FONT_OPTIONS[0];

export function useNotebookFont() {
  const { font, setFont } = useStore();
  return { font: FONT_OPTIONS.find((f) => f.id === font) ?? SERIF, setFont };
}
