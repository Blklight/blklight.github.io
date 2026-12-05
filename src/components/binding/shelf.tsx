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
  /** Spine under the pointer or keyboard focus: it lifts a little off the shelf. */
  const [lifted, setLifted] = useState<string>();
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
        className="flex items-end gap-1.5 overflow-x-auto px-2 pt-10"
        style={{ minHeight: height + 40 }}
      >
        {items.map((item) => {
          const open = selected === item.id;
          const s = item.spineWidth;
          return (
            <li
              key={item.id}
              className="relative shrink-0 transition-[width] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] [perspective:1400px] motion-reduce:transition-none"
              style={{
                width: open ? coverW : s,
                height,
                zIndex: open ? 10 : undefined,
              }}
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
                    ? `translateY(-24px) translateZ(${-s / 2 + 60}px) rotateY(-90deg)`
                    : `translateY(${lifted === item.id ? -10 : 0}px) translateZ(${-coverW / 2}px) rotateY(0deg)`,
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
                      ? "shadow-[0_30px_50px_-18px_rgb(0_0_0/0.55)]"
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
                  className="absolute -top-9 right-0 inline-flex items-center gap-1.5 border border-foreground bg-background px-2 py-1 font-mono text-[0.65rem] uppercase tracking-widest shadow-md hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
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
