import { create } from "zustand";

interface ProgressState {
  /** Documents read, by id (shared across trails). */
  read: string[];
  /** Last document read in each trail. */
  last: Record<string, string>;
  markRead: (docId: string, scopeId: string) => void;
}

/** The lab's reading progress, in memory. Real trails read and write it through the API. */
export const useProgressStore = create<ProgressState>()((set) => ({
  read: [],
  last: {},
  markRead: (docId, scopeId) =>
    set((s) =>
      s.last[scopeId] === docId && s.read.includes(docId)
        ? s
        : {
            read: s.read.includes(docId) ? s.read : [...s.read, docId],
            last: { ...s.last, [scopeId]: docId },
          },
    ),
}));
