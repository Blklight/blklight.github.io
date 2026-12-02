import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRemoteSync, type NotesRemote } from "@/features/notes/remote";
import { useNotesStore } from "@/features/notes/store";

function fakeRemote() {
  let resolveCreate: (id: string) => void = () => {};
  const remote = {
    create: vi.fn(
      () =>
        new Promise<string>((r) => {
          resolveCreate = r;
        }),
    ),
    update: vi.fn(async () => {}),
    remove: vi.fn(async () => {}),
    onError: vi.fn(),
  } satisfies NotesRemote;
  return { remote, serverReplies: (id: string) => resolveCreate(id) };
}

describe("notes remote sync", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    useNotesStore.getState().disconnect();
    vi.useRealTimers();
  });

  it("sends edits made before the create returns to the server id, merged per pause", async () => {
    const { remote, serverReplies } = fakeRemote();
    useNotesStore.getState().connect([], createRemoteSync(remote));
    const { add, update, move } = useNotesStore.getState();

    const note = add({ scopeId: "book", docId: "doc", text: "" });
    update(note.id, { text: "rev" });
    update(note.id, { text: "revisar" });
    move(note.id, 10, 20);
    expect(remote.create).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(500);
    expect(remote.update).not.toHaveBeenCalled();

    serverReplies("srv-1");
    await vi.advanceTimersByTimeAsync(0);
    expect(remote.update).toHaveBeenCalledTimes(1);
    expect(remote.update).toHaveBeenCalledWith("srv-1", {
      text: "revisar",
      board: { x: 10, y: 20 },
    });
  });

  it("deletes a note even when the create is still on its way, and drops its pending edit", async () => {
    const { remote, serverReplies } = fakeRemote();
    useNotesStore.getState().connect([], createRemoteSync(remote));
    const { add, update, remove } = useNotesStore.getState();

    const note = add({ scopeId: "book", text: "" });
    update(note.id, { text: "x" });
    remove(note.id);
    serverReplies("srv-2");
    await vi.advanceTimersByTimeAsync(1000);

    expect(remote.remove).toHaveBeenCalledWith("srv-2");
    expect(remote.update).not.toHaveBeenCalled();
  });

  it("treats loaded notes as already on the server and flushes on disconnect", async () => {
    const { remote } = fakeRemote();
    const loaded = {
      id: "srv-3",
      scopeId: "book",
      text: "",
      createdAt: "",
      updatedAt: "",
    };
    useNotesStore.getState().connect([loaded], createRemoteSync(remote));
    useNotesStore.getState().update("srv-3", { text: "agora" });
    useNotesStore.getState().disconnect();
    await vi.advanceTimersByTimeAsync(0);

    expect(remote.create).not.toHaveBeenCalled();
    expect(remote.update).toHaveBeenCalledWith("srv-3", { text: "agora" });
    expect(useNotesStore.getState().notes).toEqual([]);
  });
});
