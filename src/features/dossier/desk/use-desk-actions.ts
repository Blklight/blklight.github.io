"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SaveState } from "@/components/page-actions";
import { createDocument } from "@/features/documents/api";
import { documentKeys } from "@/features/documents/queries";
import {
  addTrailDocument,
  createTrailSection,
  deleteTrail,
  deleteTrailSection,
  getOwnTrail,
  publishTrail,
  removeTrailItem,
  reorderTrail,
  type TrailFields,
  type TrailFull,
  unpublishTrail,
  updateTrail,
  updateTrailItem,
  updateTrailSection,
} from "../api";
import { flattenOrder, groupItems } from "../trail-order";
import * as edits from "./desk-edits";
import type { DeskActions } from "./types";

export const ownTrailKey = (id: string) => ["own-trail", id] as const;

const TYPING_MS = 800;
type ItemFields = Parameters<DeskActions["updateItem"]>[1];

const byPosition = (items: TrailFull["items"]) =>
  [...items].sort((a, b) => a.position - b.position).map((i) => i.id);

/**
 * `DeskActions` over the API. Edits show at once and go out one at a time;
 * the trail is read back only when none is left, so an old answer never
 * undoes a newer edit. What is typed waits for a pause, and goes out when the
 * desk closes. After an error the desk goes back to what the server has.
 */
export function useDeskActions(
  id: string,
  announce: (text: string, tone?: "ok" | "error") => void,
) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const t = useTranslations("trailDesk");
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const waiting = useRef(0);
  const failed = useRef(false);
  const deleted = useRef(false);
  /** Counts edits: an answer asked for before the latest one is stale. */
  const version = useRef(0);
  const fields = useRef<TrailFields>({});
  const itemFields = useRef(new Map<string, ItemFields>());
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const typed = useCallback(
    () => Object.keys(fields.current).length > 0 || itemFields.current.size > 0,
    [],
  );

  /** Reads the trail back, its order grouped by tab (the API adds new items at the end). */
  const reload = useCallback(async () => {
    const at = version.current;
    const fresh = await getOwnTrail(id);
    const order = flattenOrder(groupItems(fresh.sections, fresh.items));
    if (version.current !== at) return;
    if (order.join() !== byPosition(fresh.items).join())
      await reorderTrail(id, order);
    if (version.current !== at) return;
    queryClient.setQueryData<TrailFull>(ownTrailKey(id), {
      ...fresh,
      items: fresh.items.map((i) => ({
        ...i,
        position: order.indexOf(i.id) + 1,
      })),
    });
  }, [id, queryClient]);

  const run = useCallback(
    (
      save: () => Promise<unknown>,
      show?: (trail: TrailFull) => TrailFull,
    ): Promise<boolean> => {
      version.current += 1;
      waiting.current += 1;
      setSaveState("saving");
      if (show)
        queryClient.setQueryData<TrailFull>(
          ownTrailKey(id),
          (now) => now && show(now),
        );
      const done = queue.current.then(save).then(
        () => true,
        () => {
          failed.current = true;
          announce(t("saveError"), "error");
          return false;
        },
      );
      queue.current = done.then(async () => {
        waiting.current -= 1;
        if (waiting.current > 0 || deleted.current) return;
        await reload().catch(() => {
          failed.current = true;
        });
        if (waiting.current > 0) return;
        setSaveState(failed.current ? "error" : typed() ? "pending" : "saved");
        failed.current = false;
        queryClient.invalidateQueries({ queryKey: ["my-trails"] });
      });
      return done;
    },
    [id, queryClient, announce, t, reload, typed],
  );

  /** Sends what was typed. A patch that fails waits for the next one. */
  const flush = useCallback(() => {
    clearTimeout(timer.current);
    const patch = fields.current;
    const items = itemFields.current;
    fields.current = {};
    itemFields.current = new Map();
    if (Object.keys(patch).length > 0)
      run(() =>
        updateTrail(id, patch).catch((error) => {
          fields.current = { ...patch, ...fields.current };
          throw error;
        }),
      );
    for (const [itemId, change] of items)
      run(() =>
        updateTrailItem(id, itemId, change).catch((error) => {
          itemFields.current.set(itemId, {
            ...change,
            ...itemFields.current.get(itemId),
          });
          throw error;
        }),
      );
  }, [id, run]);

  const later = useCallback(() => {
    clearTimeout(timer.current);
    if (!typed()) return;
    setSaveState("pending");
    timer.current = setTimeout(flush, TYPING_MS);
  }, [flush, typed]);

  useEffect(() => {
    const leaving = (e: BeforeUnloadEvent) => {
      if (!typed() && waiting.current === 0) return;
      flush();
      e.preventDefault();
    };
    // A sheet may have been written or published in another window.
    const back = () => {
      if (waiting.current === 0) reload().catch(() => {});
    };
    window.addEventListener("beforeunload", leaving);
    window.addEventListener("focus", back);
    return () => {
      window.removeEventListener("beforeunload", leaving);
      window.removeEventListener("focus", back);
      flush();
    };
  }, [flush, reload, typed]);

  const actions = useMemo<DeskActions>(
    () => ({
      saveFields: (next) => {
        fields.current = { ...fields.current, ...next };
        if (next.title !== undefined) {
          const title = next.title.trim();
          if (title) fields.current.title = title;
          else delete fields.current.title;
        }
        if ("categoryId" in next) flush();
        else later();
      },
      addSection: (section) => {
        run(() => createTrailSection(id, section));
      },
      updateSection: (sectionId, section) => {
        run(
          () => updateTrailSection(id, sectionId, section),
          edits.updateSection(sectionId, section),
        );
      },
      moveSection: (sectionId, by) => {
        run(
          async () => {
            const now = await getOwnTrail(id);
            const next = edits.moveSection(sectionId, by)(now);
            for (const s of next.sections)
              if (
                now.sections.find((x) => x.id === s.id)?.position !== s.position
              )
                await updateTrailSection(id, s.id, { position: s.position });
          },
          edits.moveSection(sectionId, by),
        );
      },
      removeSection: (sectionId) => {
        run(
          () => deleteTrailSection(id, sectionId),
          edits.removeSection(sectionId),
        );
      },
      place: (itemId, sectionId, index) => {
        const move = edits.placeItem(itemId, sectionId, index);
        run(async () => {
          // Placed over what the server has by then: sheets just added are in its order too.
          const now = await getOwnTrail(id);
          const item = now.items.find((i) => i.id === itemId);
          if (item && item.sectionId !== sectionId)
            await updateTrailItem(id, itemId, { sectionId });
          await reorderTrail(id, byPosition(move(now).items));
        }, move);
      },
      addDraft: (sectionId, { title, type }) => {
        run(async () => {
          const draft = await createDocument({ title, type });
          queryClient.invalidateQueries({ queryKey: documentKeys.all });
          await addTrailDocument(id, draft.id, sectionId);
        });
      },
      addExisting: (sectionId, documents) => {
        run(async () => {
          for (const doc of documents)
            await addTrailDocument(id, doc.id, sectionId);
        });
      },
      updateItem: (itemId, change) => {
        itemFields.current.set(itemId, {
          ...itemFields.current.get(itemId),
          ...change,
        });
        queryClient.setQueryData<TrailFull>(
          ownTrailKey(id),
          (now) => now && edits.updateItem(itemId, change)(now),
        );
        if ("stamp" in change) flush();
        else later();
      },
      removeItem: (itemId) => {
        itemFields.current.delete(itemId);
        run(() => removeTrailItem(id, itemId), edits.removeItem(itemId));
      },
      publish: async () => {
        flush();
        if (await run(() => publishTrail(id))) announce(t("publishedNow"));
      },
      unpublish: async () => {
        flush();
        if (await run(() => unpublishTrail(id))) announce(t("unpublishedNow"));
      },
      remove: async () => {
        clearTimeout(timer.current);
        fields.current = {};
        itemFields.current.clear();
        const gone = await run(async () => {
          await deleteTrail(id);
          deleted.current = true;
        });
        if (!gone) return;
        await queryClient.invalidateQueries({ queryKey: ["my-trails"] });
        router.push("/write");
      },
    }),
    [id, run, flush, later, queryClient, router, announce, t],
  );

  return { actions, saveState };
}
