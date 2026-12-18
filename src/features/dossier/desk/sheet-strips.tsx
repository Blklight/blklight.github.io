"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { type DragEvent, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import type { TrailFull } from "../api";
import { groupItems, stepItem } from "../trail-order";
import { DeskSheet, SHEET_BOX } from "./desk-sheet";
import { LooseLabel, StripLabel } from "./strip-label";
import { type DeskActions, type DeskItem, TAB_COLORS } from "./types";

const DRAG_SHEET = "application/x-blklight-sheet";

/**
 * The trail laid out: a strip per tab, its sheets in reading order. Drag a
 * sheet, or Alt+←/→ on it, to move it; click it for its details.
 */
export function SheetStrips({
  trail,
  actions,
  onOpen,
  onAdd,
}: {
  trail: TrailFull;
  actions: DeskActions;
  onOpen: (item: DeskItem) => void;
  onAdd: (sectionId: string | null) => void;
}) {
  const t = useTranslations("trailDesk");
  const root = useRef<HTMLDivElement>(null);
  const groups = groupItems(trail.sections, trail.items);
  const sections = [...trail.sections].sort((a, b) => a.position - b.position);
  const order = groups.flatMap((g) => g.items);
  const [dragged, setDragged] = useState<string>();
  /** Where the dragged sheet would land, counted without it. */
  const [drop, setDrop] = useState<{ strip: string; index: number }>();

  // A sheet moved to another strip is drawn anew there: give it back the focus.
  const moved = useRef<string>(undefined);
  useEffect(() => {
    if (!moved.current) return;
    root.current
      ?.querySelector<HTMLElement>(`[data-item="${moved.current}"]`)
      ?.focus();
    moved.current = undefined;
  });

  const over = (e: DragEvent, strip: string, index: number) => {
    if (!e.dataTransfer.types.includes(DRAG_SHEET)) return;
    e.preventDefault();
    e.stopPropagation();
    setDrop((d) =>
      d?.strip === strip && d.index === index ? d : { strip, index },
    );
  };
  const clear = () => {
    setDragged(undefined);
    setDrop(undefined);
  };

  return (
    // Short tabs share a row; a long one takes it whole.
    <div ref={root} className="flex flex-wrap items-stretch gap-x-6 gap-y-8">
      <p className="w-full font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground">
        {t("sheets", { count: order.length })}
        {order.length > 1 && (
          <span className="hidden md:inline"> · {t("moveHint")}</span>
        )}
      </p>
      {groups.map((group) => {
        const at = sections.findIndex((s) => s.id === group.sectionId);
        const section = sections[at];
        if (!section && group.items.length === 0 && sections.length > 0)
          return null;
        const key = group.sectionId ?? "_loose";
        const rest = group.items.filter((c) => c.id !== dragged);
        const mark = drop?.strip === key ? drop.index : undefined;
        return (
          <section
            key={key}
            aria-label={section?.title ?? t("loose")}
            className="flex w-full min-w-0 flex-col items-start sm:w-auto sm:max-w-full sm:grow"
          >
            {section ? (
              <StripLabel
                key={section.title}
                section={section}
                index={at}
                last={at === sections.length - 1}
                actions={actions}
              />
            ) : (
              sections.length > 0 && <LooseLabel />
            )}
            <div
              onDragOver={(e) => over(e, key, rest.length)}
              onDragLeave={(e) =>
                !e.currentTarget.contains(e.relatedTarget as Node) &&
                setDrop(undefined)
              }
              onDrop={(e) => {
                const id = e.dataTransfer.getData(DRAG_SHEET);
                if (!id || !drop) return;
                e.preventDefault();
                actions.place(id, group.sectionId, drop.index);
                clear();
              }}
              className={cn(
                "background-texture w-full flex-1 border-t-4 bg-muted/50 p-5 shadow-[inset_0_14px_20px_-16px_rgb(0_0_0/0.35),inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_12%,transparent)]",
                mark !== undefined && "bg-muted",
              )}
              style={{ borderTopColor: section?.color ?? "var(--muted)" }}
            >
              <ol className="grid grid-cols-2 gap-5 sm:flex sm:flex-wrap">
                {group.items.map((item) => {
                  const index = rest.indexOf(item);
                  return (
                    <li
                      key={item.id}
                      onDragOver={(e) => {
                        if (index < 0) return over(e, key, mark ?? rest.length);
                        const box = e.currentTarget.getBoundingClientRect();
                        const after = e.clientX > box.left + box.width / 2;
                        over(e, key, index + (after ? 1 : 0));
                      }}
                      className={cn(
                        "relative",
                        item.id === dragged && "opacity-35",
                        mark !== undefined &&
                          index === mark &&
                          "before:absolute before:-left-3 before:inset-y-0 before:w-1 before:bg-foreground",
                        mark === rest.length &&
                          index === rest.length - 1 &&
                          index >= 0 &&
                          "after:absolute after:-right-3 after:inset-y-0 after:w-1 after:bg-foreground",
                      )}
                    >
                      <DeskSheet
                        item={item}
                        number={order.indexOf(item) + 1}
                        data-item={item.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData(DRAG_SHEET, item.id);
                          e.dataTransfer.effectAllowed = "move";
                          setDragged(item.id);
                        }}
                        onDragEnd={clear}
                        onClick={() => onOpen(item)}
                        onKeyDown={(e) => {
                          const by =
                            e.key === "ArrowLeft"
                              ? -1
                              : e.key === "ArrowRight"
                                ? 1
                                : 0;
                          if (!e.altKey || !by) return;
                          e.preventDefault();
                          const to = stepItem(groups, item.id, by);
                          if (!to) return;
                          moved.current = item.id;
                          actions.place(item.id, to.sectionId, to.index);
                        }}
                      />
                    </li>
                  );
                })}
                <li>
                  <button
                    type="button"
                    aria-label={
                      section ? t("addTo", { tab: section.title }) : t("add")
                    }
                    onClick={() => onAdd(group.sectionId)}
                    className={cn(
                      SHEET_BOX,
                      "flex flex-col items-center justify-center gap-2 border border-dashed border-foreground/50 font-mono text-[0.65rem] uppercase tracking-[0.15em] hover:border-foreground hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground",
                    )}
                  >
                    <Plus aria-hidden className="size-5" />
                    {t("add")}
                  </button>
                </li>
              </ol>
            </div>
          </section>
        );
      })}
      <button
        type="button"
        onClick={() =>
          actions.addSection({
            title: t("newTabTitle", { n: sections.length + 1 }),
            color: TAB_COLORS[sections.length % TAB_COLORS.length],
          })
        }
        className="inline-flex min-h-11 items-center gap-2 self-end border border-dashed border-foreground/50 px-4 font-mono text-xs uppercase tracking-[0.14em] hover:border-foreground hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-foreground"
      >
        <Plus aria-hidden className="size-4" />
        {t("newTab")}
      </button>
    </div>
  );
}
