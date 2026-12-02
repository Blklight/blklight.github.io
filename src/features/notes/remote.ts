import type { Annotation } from "./types";

export type RemotePatch = Partial<
  Pick<Annotation, "text" | "color" | "sectionId" | "board" | "size">
>;

/** Where notes persist (the API); the store stays the screen's source of truth. */
export interface NotesRemote {
  /** Saves a new note and resolves with its server id. */
  create: (note: Annotation) => Promise<string>;
  update: (serverId: string, patch: RemotePatch) => Promise<void>;
  remove: (serverId: string) => Promise<void>;
  onError: (error: unknown) => void;
}

export interface RemoteSync {
  /** Notes that came from the server: their local id is the server id. */
  known: (ids: string[]) => void;
  created: (note: Annotation) => void;
  changed: (id: string, patch: RemotePatch) => void;
  removed: (id: string) => void;
  /** Sends what is still waiting on the debounce (e.g. when leaving the page). */
  flush: () => void;
}

/** Typing and dragging send one request per pause, not per keystroke. */
const DEBOUNCE_MS = 500;

/**
 * Mirrors store actions to the remote. A note made on screen keeps its local
 * id; requests for it wait for the create to return the server id, so an edit
 * or delete right after creating still reaches the right row.
 */
export function createRemoteSync(remote: NotesRemote): RemoteSync {
  const serverIds = new Map<string, Promise<string>>();
  const pending = new Map<string, RemotePatch>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  const send = (id: string) => {
    timers.delete(id);
    const patch = pending.get(id);
    pending.delete(id);
    const serverId = serverIds.get(id);
    if (!patch || !serverId) return;
    serverId.then((sid) => remote.update(sid, patch)).catch(remote.onError);
  };

  return {
    known: (ids) => {
      for (const id of ids) serverIds.set(id, Promise.resolve(id));
    },
    created: (note) => {
      const created = remote.create(note);
      created.catch(remote.onError);
      serverIds.set(note.id, created);
    },
    changed: (id, patch) => {
      pending.set(id, { ...pending.get(id), ...patch });
      clearTimeout(timers.get(id));
      timers.set(
        id,
        setTimeout(() => send(id), DEBOUNCE_MS),
      );
    },
    removed: (id) => {
      clearTimeout(timers.get(id));
      timers.delete(id);
      pending.delete(id);
      const serverId = serverIds.get(id);
      serverIds.delete(id);
      serverId?.then((sid) => remote.remove(sid)).catch(remote.onError);
    },
    flush: () => {
      for (const [id, timer] of timers) {
        clearTimeout(timer);
        send(id);
      }
    },
  };
}
