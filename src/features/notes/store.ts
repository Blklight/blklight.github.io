import { create } from "zustand";
import type { RemoteSync } from "./remote";
import type { Annotation } from "./types";

type NewAnnotation = Omit<Annotation, "id" | "createdAt" | "updatedAt">;

interface NotesState {
  notes: Annotation[];
  /** Highlighter on: selecting text offers to mark it. */
  marking: boolean;
  /** Set by a page whose notes persist (the API); absent in the lab, which keeps notes in memory. */
  sync?: RemoteSync;
  setMarking: (on: boolean) => void;
  /** Replaces the notes with what the server holds and starts mirroring changes to it. */
  connect: (notes: Annotation[], sync: RemoteSync) => void;
  disconnect: () => void;
  add: (note: NewAnnotation) => Annotation;
  update: (
    id: string,
    patch: Partial<Pick<Annotation, "text" | "color" | "sectionId">>,
  ) => void;
  move: (id: string, x: number, y: number) => void;
  resize: (id: string, w: number, h: number) => void;
  remove: (id: string) => void;
}

export const useNotesStore = create<NotesState>()((set, get) => ({
  notes: [],
  marking: false,
  setMarking: (marking) => set({ marking }),
  connect: (notes, sync) => {
    sync.known(notes.map((n) => n.id));
    set({ notes, sync });
  },
  disconnect: () => {
    get().sync?.flush();
    set({ notes: [], sync: undefined });
  },
  add: (input) => {
    const now = new Date().toISOString();
    const note: Annotation = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    set((s) => ({ notes: [...s.notes, note] }));
    get().sync?.created(note);
    return note;
  },
  update: (id, patch) => {
    set((s) => ({
      notes: s.notes.map((n) =>
        n.id === id
          ? { ...n, ...patch, updatedAt: new Date().toISOString() }
          : n,
      ),
    }));
    get().sync?.changed(id, patch);
  },
  move: (id, x, y) => {
    set((s) => ({
      notes: s.notes.map((n) => (n.id === id ? { ...n, board: { x, y } } : n)),
    }));
    get().sync?.changed(id, { board: { x, y } });
  },
  resize: (id, w, h) => {
    set((s) => ({
      notes: s.notes.map((n) => (n.id === id ? { ...n, size: { w, h } } : n)),
    }));
    get().sync?.changed(id, { size: { w, h } });
  },
  remove: (id) => {
    set((s) => ({ notes: s.notes.filter((n) => n.id !== id) }));
    get().sync?.removed(id);
  },
}));
