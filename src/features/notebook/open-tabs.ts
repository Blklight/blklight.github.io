import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** Open documents shown as tabs, kept on this device. Ids no longer in the tree are dropped where they are read. */
interface OpenTabsState {
  open: string[];
  openTab: (id: string) => void;
  closeTab: (id: string) => void;
}

export const useOpenTabs = create<OpenTabsState>()(
  persist(
    (set) => ({
      open: [],
      openTab: (id) =>
        set((s) => (s.open.includes(id) ? s : { open: [...s.open, id] })),
      closeTab: (id) => set((s) => ({ open: s.open.filter((o) => o !== id) })),
    }),
    {
      name: "notebook-open-tabs",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
