import { useQueryClient } from "@tanstack/react-query";
import type { Editor } from "@tiptap/react";
import { isAxiosError } from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { getMyDocumentById, updateDocument } from "@/features/documents/api";
import { documentKeys } from "@/features/documents/queries";
import type { MyDocumentDetail } from "@/types/api.types";
import { blocksAddedElsewhere } from "./merge";
import { notebookKeys } from "./queries";

const SAVE_DELAY = 800;
const ATTEMPTS = 3;

type Body = Record<string, unknown>;
type SaveState = "saved" | "saving" | "error";

/**
 * Saves the body a moment after typing stops, and whatever is pending when the page closes. Each save names the
 * version it started from; when the page changed elsewhere (another tab, a passage sent from the reader) the blocks
 * added there join the end of this one instead of being overwritten.
 */
export function useBodySave(doc: MyDocumentDetail) {
  const { id } = doc;
  const queryClient = useQueryClient();
  const base = useRef({ content: doc.content, updatedAt: doc.updatedAt });
  const editorRef = useRef<Editor | null>(null);
  const pending = useRef<Body | null>(null);
  const sent = useRef<Body | null>(null);
  const saving = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [state, setState] = useState<SaveState>("saved");
  const [savedAt, setSavedAt] = useState(() => new Date(doc.updatedAt));

  const save = useCallback(
    async (first: Body): Promise<Body> => {
      let content = first;
      for (let attempt = 1; ; attempt++) {
        try {
          const lost = sent.current;
          sent.current = content;
          const saved = await updateDocument(id, {
            content,
            baseUpdatedAt: base.current.updatedAt,
          }).catch((error) => {
            sent.current =
              isAxiosError(error) && error.response ? lost : content;
            throw error;
          });
          sent.current = null;
          base.current = { content, updatedAt: saved.updatedAt };
          return content;
        } catch (error) {
          const editor = editorRef.current;
          const conflict =
            isAxiosError(error) && error.response?.status === 409;
          if (!conflict || !editor || attempt === ATTEMPTS) throw error;
          const server = await getMyDocumentById(id);
          const extra = blocksAddedElsewhere(
            editor.schema,
            server.content,
            base.current.content,
            sent.current,
          );
          base.current = {
            content: server.content,
            updatedAt: server.updatedAt,
          };
          sent.current = null;
          if (extra.length === 0) continue;
          content = {
            ...content,
            content: [
              ...((content.content as unknown[]) ?? []),
              ...extra.map((node) => node.toJSON()),
            ],
          };
          if (editor.isDestroyed) continue;
          const { tr } = editor.state;
          tr.insert(tr.doc.content.size, extra);
          editor.view.dispatch(
            tr.setMeta("preventUpdate", true).setMeta("addToHistory", false),
          );
          if (pending.current) pending.current = editor.getJSON() as Body;
        }
      }
    },
    [id],
  );

  const flush = useCallback(async () => {
    clearTimeout(timer.current);
    // One save at a time: a second one would start from a version the first is about to replace.
    if (saving.current || !pending.current) return;
    saving.current = true;
    setState("saving");
    try {
      while (pending.current) {
        const content: Body = pending.current;
        pending.current = null;
        try {
          const saved = await save(content);
          await queryClient.cancelQueries({
            queryKey: documentKeys.detail(id),
          });
          // Reopening the tab reads the cache: keep it on what was saved.
          queryClient.setQueryData<MyDocumentDetail>(
            documentKeys.detail(id),
            (old) =>
              old
                ? { ...old, content: saved, updatedAt: base.current.updatedAt }
                : old,
          );
          // The body may link to other pages now, or no longer; its own backlinks come from theirs.
          void queryClient.invalidateQueries({
            queryKey: notebookKeys.links(),
            predicate: ({ queryKey }) => queryKey.at(-1) !== id,
          });
        } catch (error) {
          pending.current ??= content;
          throw error;
        }
      }
      setSavedAt(new Date());
      setState("saved");
    } catch {
      setState("error");
    } finally {
      saving.current = false;
    }
  }, [id, queryClient, save]);

  const queue = useCallback(
    (editor: Editor) => {
      editorRef.current = editor;
      pending.current = editor.getJSON() as Body;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), SAVE_DELAY);
    },
    [flush],
  );

  /** A newer version arrived and nothing here waits to be saved: show it. */
  const receive = useCallback((editor: Editor, next: MyDocumentDetail) => {
    if (pending.current || saving.current) return;
    if (new Date(next.updatedAt) <= new Date(base.current.updatedAt)) return;
    base.current = { content: next.content, updatedAt: next.updatedAt };
    setSavedAt(new Date(next.updatedAt));
    const shown = editor.state.doc;
    const { from, to } = editor.state.selection;
    const incoming = next.content
      ? editor.schema.nodeFromJSON(next.content)
      : null;
    if (!incoming || incoming.eq(shown)) return;
    editor.commands.setContent(next.content, { emitUpdate: false });
    const end = editor.state.doc.content.size;
    editor.commands.setTextSelection({
      from: Math.min(from, end),
      to: Math.min(to, end),
    });
  }, []);

  useEffect(() => () => void flush(), [flush]);
  return { state, savedAt, queue, flush, receive };
}
