"use client";

import { X } from "lucide-react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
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
/** Width kept free beside the pulled cover for its close button. */
const CLOSE_ROOM = 110;
const TURN =
  "transition-[transform,box-shadow] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none";

/**
 * A row of volumes standing on a shelf, spine out. Each is a box: the spine
 * on its front face, the cover on its side. Picking one pulls it off the
 * shelf and turns it a quarter to show the cover; the cover's button (or
 * Enter) opens it. "Back to the spine", Escape, a click outside or another
 * spine puts it back. Arrow keys walk the shelf.
 */
export function Shelf({
  items,
  height = 440,
  openLabel,
  closeLabel,
  onOpen,
}: {
  items: ShelfItem[];
  height?: number;
  openLabel: string;
  closeLabel: string;
  onOpen: (id: string) => void;
}) {
  const [selected, setSelected] = useState<string>();
  /** Spine under the pointer or keyboard focus: pulled a little toward the reader. */
  const [lifted, setLifted] = useState<string>();
  /** Where the pulled volume's cover lands: shift from its spine, and which side gets the close button. */
  const [place, setPlace] = useState<{ tx: number; side: "right" | "left" }>({
    tx: 0,
    side: "right",
  });
  const listRef = useRef<HTMLUListElement>(null);
  const scale = height / COVER_H;
  const coverW = COVER_W * scale;

  const putBack = (focusSpine = true) => {
    const id = selected;
    setSelected(undefined);
    if (focusSpine && id)
      requestAnimationFrame(() =>
        listRef.current
          ?.querySelector<HTMLElement>(`[data-shelf-spine="${id}"]`)
          ?.focus(),
      );
  };

  useEffect(() => {
    if (!selected) return;
    const onDown = (e: PointerEvent) => {
      if (!listRef.current?.contains(e.target as Node)) setSelected(undefined);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [selected]);

  /** Centered on its spine, kept inside the shelf; the others don't move. */
  const pull = (id: string) => {
    const ul = listRef.current;
    const li = ul?.querySelector<HTMLElement>(`[data-shelf-item="${id}"]`);
    if (ul && li) {
      const room = Math.max(ul.scrollWidth, ul.clientWidth);
      const center = li.offsetLeft + li.offsetWidth / 2;
      const left = Math.min(
        Math.max(center - coverW / 2, 0),
        Math.max(0, room - coverW),
      );
      setPlace({
        tx: left + coverW / 2 - center,
        side: left + coverW + CLOSE_ROOM <= room ? "right" : "left",
      });
    }
    setSelected(id);
    requestAnimationFrame(() =>
      ul
        ?.querySelector<HTMLElement>(`[data-shelf-cover="${id}"] button`)
        ?.focus(),
    );
  };

  const focusables = () =>
    Array.from(
      listRef.current?.querySelectorAll<HTMLElement>(
        '[data-shelf-spine]:not([tabindex="-1"]), [data-shelf-cover]:not([inert]) button',
      ) ?? [],
    );

  const onKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === "Escape" && selected) {
      putBack();
      return;
    }
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const all = focusables();
    const next =
      all[
        all.indexOf(document.activeElement as HTMLElement) +
          (e.key === "ArrowRight" ? 1 : -1)
      ];
    if (next) {
      e.preventDefault();
      next.focus();
    }
  };

  return (
    <div>
      <ul
        ref={listRef}
        onKeyDown={onKeyDown}
        className="relative flex items-end gap-3 overflow-x-auto px-2 pt-10 pb-1"
        style={{ minHeight: height + 40 }}
      >
        {items.map((item) => {
          const open = selected === item.id;
          const s = item.spineWidth;
          return (
            <li
              key={item.id}
              data-shelf-item={item.id}
              className="relative shrink-0 [perspective:1400px]"
              style={{ width: s, height, zIndex: open ? 10 : undefined }}
            >
              {/* The volume: a box s wide and coverW deep, front face kept at the same depth. */}
              <div
                className={cn(
                  "absolute top-0 [transform-style:preserve-3d]",
                  TURN,
                )}
                style={{
                  left: "50%",
                  width: s,
                  height,
                  marginLeft: -s / 2,
                  transform: open
                    ? `translateX(${place.tx}px) translateZ(${-s / 2 + 80}px) rotateY(-90deg)`
                    : `translateX(0px) translateZ(${-coverW / 2 + (lifted === item.id ? 45 : 0)}px) rotateY(0deg)`,
                }}
              >
                <button
                  type="button"
                  data-shelf-spine={item.id}
                  aria-label={item.label}
                  aria-expanded={open}
                  tabIndex={open ? -1 : 0}
                  onPointerEnter={() => setLifted(item.id)}
                  onPointerLeave={() => setLifted(undefined)}
                  onFocus={() => setLifted(item.id)}
                  onBlur={() => setLifted(undefined)}
                  onClick={() => pull(item.id)}
                  className="absolute inset-0 [backface-visibility:hidden] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
                  style={{ transform: `translateZ(${coverW / 2}px)` }}
                >
                  <Spine data={item.spine} />
                </button>
                <div
                  data-shelf-cover={item.id}
                  aria-hidden={open ? undefined : true}
                  inert={open ? undefined : true}
                  className={cn(
                    "absolute top-0 overflow-hidden [backface-visibility:hidden]",
                    open
                      ? "shadow-[0_14px_28px_-10px_rgb(0_0_0/0.5)]"
                      : "shadow-none",
                  )}
                  style={{
                    width: coverW,
                    height,
                    left: (s - coverW) / 2,
                    transform: `rotateY(90deg) translateZ(${s / 2}px)`,
                  }}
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
                      readFlags={Array.from(
                        { length: item.count },
                        () => false,
                      )}
                      openLabel={openLabel}
                      onOpen={() => onOpen(item.id)}
                    />
                  </div>
                </div>
              </div>
              {open && (
                <button
                  type="button"
                  onClick={() => putBack()}
                  className="absolute top-0 z-20 inline-flex items-center gap-1.5 border border-foreground bg-background px-2 py-1 font-mono text-[0.65rem] uppercase tracking-widest shadow-md hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
                  style={
                    place.side === "right"
                      ? { left: s / 2 + place.tx + coverW / 2 + 12 }
                      : { right: s / 2 - place.tx + coverW / 2 + 12 }
                  }
                >
                  <X className="size-3" aria-hidden />
                  {closeLabel}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {/* The shelf board the volumes stand on. */}
      <div
        aria-hidden
        className="h-3 bg-foreground shadow-[0_10px_16px_-8px_rgb(0_0_0/0.45)]"
      />
    </div>
  );
}
