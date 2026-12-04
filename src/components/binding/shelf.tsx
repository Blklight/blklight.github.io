"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import { DossierCover } from "@/components/dossier/dossier-cover";
import "@/components/dossier/dossier.css";
import type { DossierCoverData } from "@/features/dossier/types";
import { cn } from "@/lib/utils";
import { Spine, type SpineData } from "./spine";

export interface ShelfItem {
  id: string;
  spine: SpineData;
  spineWidth: number;
  cover: DossierCoverData;
  /** Documents (or chapters): the cover's count. */
  count: number;
  /** Accessible name of the spine button, e.g. "TRL-001 · Desenho do zero · 7 documentos". */
  label: string;
}

/** Real cover size (the folder's board on a 1440×900 screen), scaled to the shelf height. */
const COVER_W = 630;
const COVER_H = 808;

/**
 * A row of spines. Clicking one turns it to its cover; the cover's button (or
 * Enter on it) opens the item. Arrow keys walk the shelf, Escape turns the
 * cover back to its spine.
 */
export function Shelf({
  items,
  height = 440,
  openLabel,
  onOpen,
}: {
  items: ShelfItem[];
  height?: number;
  openLabel: string;
  onOpen: (id: string) => void;
}) {
  const [selected, setSelected] = useState<string>();
  const listRef = useRef<HTMLUListElement>(null);
  const scale = height / COVER_H;

  const focusables = () =>
    Array.from(
      listRef.current?.querySelectorAll<HTMLElement>(
        '[data-shelf-spine]:not([tabindex="-1"]), [data-shelf-cover]:not([inert]) button',
      ) ?? [],
    );

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === "Escape" && selected) {
      const id = selected;
      setSelected(undefined);
      requestAnimationFrame(() =>
        listRef.current
          ?.querySelector<HTMLElement>(`[data-shelf-spine="${id}"]`)
          ?.focus(),
      );
      return;
    }
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const all = focusables();
    const i = all.indexOf(document.activeElement as HTMLElement);
    const next = all[i + (e.key === "ArrowRight" ? 1 : -1)];
    if (next) {
      e.preventDefault();
      next.focus();
    }
  };

  return (
    <ul
      ref={listRef}
      onKeyDown={onKeyDown}
      className="flex items-end gap-1 overflow-x-auto border-b-8 border-foreground pb-0"
      style={{ minHeight: height }}
    >
      {items.map((item) => {
        const open = selected === item.id;
        return (
          <li
            key={item.id}
            className="relative shrink-0 transition-[width] duration-500 ease-out motion-reduce:transition-none"
            style={{ width: open ? COVER_W * scale : item.spineWidth, height }}
          >
            <button
              type="button"
              data-shelf-spine={item.id}
              aria-label={item.label}
              aria-expanded={open}
              tabIndex={open ? -1 : 0}
              onClick={() => {
                setSelected(item.id);
                requestAnimationFrame(() =>
                  listRef.current
                    ?.querySelector<HTMLElement>(
                      `[data-shelf-cover="${item.id}"] button`,
                    )
                    ?.focus(),
                );
              }}
              className={cn(
                "absolute inset-y-0 left-0 origin-right transition-transform duration-500 ease-out hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground motion-reduce:transition-none",
                open && "pointer-events-none scale-x-0",
              )}
              style={{ width: item.spineWidth }}
            >
              <Spine data={item.spine} />
            </button>
            <div
              data-shelf-cover={item.id}
              aria-hidden={open ? undefined : true}
              inert={open ? undefined : true}
              className={cn(
                "absolute top-0 left-0 origin-left overflow-hidden transition-transform duration-500 ease-out motion-reduce:transition-none",
                !open && "scale-x-0",
              )}
              style={{ width: COVER_W * scale, height }}
            >
              <div
                className="origin-top-left"
                style={{
                  width: COVER_W,
                  height: COVER_H,
                  transform: `scale(${scale})`,
                }}
              >
                <DossierCover
                  cover={item.cover}
                  readFlags={Array.from({ length: item.count }, () => false)}
                  openLabel={openLabel}
                  onOpen={() => onOpen(item.id)}
                />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
