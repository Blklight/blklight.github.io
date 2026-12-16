"use client";

import { X } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { DossierCover } from "@/components/dossier/dossier-cover";
import { Ear } from "@/components/dossier/dossier-tabs";
import { BOARD_EAR_SLOTS, EAR_W, PANEL_W } from "@/components/dossier/geometry";
import "@/components/dossier/dossier.css";
import type { DossierCoverData } from "@/features/dossier/types";
import { cn } from "@/lib/utils";
import { BookCover, type BookCoverData } from "./book-cover";
import { COVER_W as BOOK_COVER_W } from "./cover/style";
import { Spine, type SpineData } from "./spine";

export interface ShelfItem {
  id: string;
  spine: SpineData;
  spineWidth: number;
  /** Drawn in place of the default spine (a book's follows its cover). */
  spineNode?: ReactNode;
  /** A trail's folder cover, or a book's cover. */
  cover: DossierCoverData | BookCoverData;
  /** Documents (or chapters): the cover's count. */
  count: number;
  /** Accessible name of the spine button, e.g. "TRL-001 · Desenho do zero · 7 documentos". */
  label: string;
  /** Shown beside the pulled cover (description, tabs, progress...). */
  details?: ReactNode;
}

/** Real cover size, scaled to the shelf height: the folder's board on a 1440×900 screen, or a book's. */
const COVER_H = 808;
const coverWidth = (item: ShelfItem) =>
  "code" in item.cover ? PANEL_W : BOOK_COVER_W;
/** How much bigger the pulled volume shows at most (it comes toward the reader); never taller than the window allows. */
const MAX_PULL = 1.5;
/** Kept free above the pulled cover: the navbar, the "Voltar" button and a margin. */
const ABOVE_ROOM = 57 + 34 + 16;
const PERSPECTIVE = 1400;
/** Room above each row (for a pulled volume and its button) and the board under it. */
const HEADROOM = 40;
const BOARD = 12;
const TURN_MS = 700;
/** Width of the details panel beside the pulled cover, and its gap. */
const DETAILS_W = 280;
const DETAILS_GAP = 28;
/** Breathing room between the volumes (and a pulled cover) and the niche's sides. */
const SIDE = 56;
const TURN =
  "transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none";

function Cover({
  item,
  height,
  openLabel,
  onOpen,
}: {
  item: ShelfItem;
  height: number;
  openLabel: string;
  onOpen: () => void;
}) {
  return (
    <div
      className="relative origin-top-left"
      style={{
        width: coverWidth(item),
        height: COVER_H,
        transform: `scale(${height / COVER_H})`,
      }}
    >
      {"code" in item.cover ? (
        <>
          <DossierCover
            cover={item.cover}
            readFlags={Array.from({ length: item.count }, () => false)}
            openLabel={openLabel}
            onOpen={onOpen}
          />
          {/* The cover's ear, as on the folder; decorative here ("Abrir trilha" is the action). */}
          <div aria-hidden inert>
            <Ear
              slot={0}
              total={BOARD_EAR_SLOTS}
              active
              label={null}
              onClick={onOpen}
              className="dossier-ear-outside"
            />
          </div>
        </>
      ) : (
        <BookCover cover={item.cover} openLabel={openLabel} onOpen={onOpen} />
      )}
    </div>
  );
}

/**
 * Volumes standing on shelves, spine out. Each is a 3D box (spine in front,
 * cover on its side). Picking one pulls it toward the reader and turns it a
 * quarter; once turned, a flat cover takes its place so it stays crisp. The
 * others never move. The cover's button (or Enter) opens it; "Voltar",
 * Escape, a click outside or another spine puts it back. Arrow keys walk the
 * shelf. Rows wrap instead of scrolling, so nothing clips the turn.
 */
export function Shelf({
  items,
  height = 440,
  openLabel,
  closeLabel,
  label,
  onOpen,
}: {
  items: ShelfItem[];
  height?: number;
  openLabel: string;
  closeLabel: string;
  /** Accessible name of the shelf. */
  label: string;
  onOpen: (id: string) => void;
}) {
  const [selected, setSelected] = useState<string>();
  /** Volumes kept above their neighbors while they turn out and back in. */
  const [raised, setRaised] = useState<string[]>([]);
  /** The turn has finished: the flat cover shows. */
  const [settled, setSettled] = useState(false);
  /** Spine under the pointer or keyboard focus: pulled a little toward the reader. */
  const [lifted, setLifted] = useState<string>();
  /** Shift of the pulled cover from its spine, so it stays inside the shelf. */
  const [tx, setTx] = useState(0);
  /** Scale of the pulled volume, fitted to the window when it was pulled. */
  const [pullScale, setPullScale] = useState(MAX_PULL);
  /** Which side of the pulled cover the details go. */
  const [detailsSide, setDetailsSide] = useState<"right" | "left">("right");
  /** The shelf's single Tab stop (roving tabindex); arrows move it. */
  const [current, setCurrent] = useState(items[0]?.id);
  const listRef = useRef<HTMLUListElement>(null);
  const pulledH = height * pullScale;
  /** The cover's ear sticks out on the right at the pulled scale. */
  const earW = EAR_W * (pulledH / COVER_H);
  const row = HEADROOM + height + BOARD;

  const putBack = (focusSpine = true) => {
    const id = selected;
    setSettled(false);
    setSelected(undefined);
    if (focusSpine && id)
      requestAnimationFrame(() =>
        listRef.current
          ?.querySelector<HTMLElement>(`[data-shelf-spine="${id}"]`)
          ?.focus(),
      );
  };

  const pull = (id: string) => {
    const ul = listRef.current;
    const li = ul?.querySelector<HTMLElement>(`[data-shelf-item="${id}"]`);
    // It grows from the middle of its spine: as tall as the room to the navbar and to the window's bottom allows.
    const rect = li?.getBoundingClientRect();
    const middle = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    const room =
      2 * Math.min(middle - ABOVE_ROOM, window.innerHeight - middle - 16);
    const scale = Math.max(1, Math.min(MAX_PULL, room / height));
    setPullScale(scale);
    const item = items.find((x) => x.id === id) ?? items[0];
    const coverWPulled = coverWidth(item) * (height / COVER_H) * scale;
    const span = coverWPulled + EAR_W * ((height * scale) / COVER_H);
    if (ul && li) {
      const center = li.offsetLeft + li.offsetWidth / 2;
      const width = ul.clientWidth;
      const fitsRight = (l: number) =>
        l + span + DETAILS_GAP + DETAILS_W <= width - SIDE;
      const fitsLeft = (l: number) => l - DETAILS_GAP - DETAILS_W >= SIDE;
      let left = Math.min(
        Math.max(center - coverWPulled / 2, SIDE),
        Math.max(SIDE, width - SIDE - span),
      );
      // Neither side has room for the details: slide the cover over until one does.
      if (!fitsRight(left) && !fitsLeft(left)) {
        const toLeft = Math.max(
          SIDE,
          width - SIDE - span - DETAILS_GAP - DETAILS_W,
        );
        const toRight = SIDE + DETAILS_W + DETAILS_GAP;
        if (fitsRight(toLeft)) left = toLeft;
        else if (fitsLeft(toRight)) left = toRight;
      }
      setTx(left + coverWPulled / 2 - center);
      setDetailsSide(fitsRight(left) || !fitsLeft(left) ? "right" : "left");
    }
    setCurrent(id);
    setSettled(false);
    setSelected(id);
    setRaised((r) => [...r.filter((x) => x !== id), id]);
  };

  // Back on the shelf: drop it below the others only once it has turned back.
  useEffect(() => {
    const back = raised.filter((id) => id !== selected);
    if (back.length === 0) return;
    const timer = setTimeout(
      () =>
        setRaised((r) =>
          r.filter((id) => id === selected || !back.includes(id)),
        ),
      TURN_MS,
    );
    return () => clearTimeout(timer);
  }, [selected, raised]);

  // Settle once the turn is over (also when motion is reduced and nothing animates).
  useEffect(() => {
    if (!selected) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const timer = setTimeout(() => setSettled(true), reduce ? 0 : TURN_MS);
    return () => clearTimeout(timer);
  }, [selected]);

  // Turned: focus the cover's action, without scrolling the page.
  useEffect(() => {
    if (!settled || !selected) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-shelf-flat="${selected}"] button`)
      ?.focus({ preventScroll: true });
  }, [settled, selected]);

  useEffect(() => {
    if (!selected) return;
    const onDown = (e: PointerEvent) => {
      if (!listRef.current?.contains(e.target as Node)) {
        setSettled(false);
        setSelected(undefined);
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [selected]);

  const focusables = () =>
    Array.from(
      listRef.current?.querySelectorAll<HTMLElement>(
        '[data-shelf-spine]:not([aria-expanded="true"]), [data-shelf-flat] button',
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
      const id = next.dataset.shelfSpine;
      if (id) setCurrent(id);
      next.focus();
    }
  };

  return (
    // The niche: a textured back panel with depth at the top; a board under each row.
    // A pulled volume grows from the middle of its spine, past the niche's edges, over the page.
    <div className="background-texture relative rounded-xs bg-muted/50 shadow-[inset_0_16px_24px_-16px_rgb(0_0_0/0.35),inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_12%,transparent)]">
      <ul
        ref={listRef}
        onKeyDown={onKeyDown}
        aria-label={label}
        className="relative flex flex-wrap items-end justify-center gap-x-3"
        style={{
          rowGap: HEADROOM + BOARD,
          paddingTop: HEADROOM,
          paddingBottom: BOARD,
          // Board: a lighter top face where volumes rest, then its darker front edge.
          backgroundImage: `linear-gradient(to bottom, transparent ${row - BOARD}px, color-mix(in oklab, var(--foreground) 55%, var(--background)) ${row - BOARD}px, color-mix(in oklab, var(--foreground) 55%, var(--background)) ${row - BOARD + 3}px, var(--foreground) ${row - BOARD + 3}px)`,
          backgroundSize: `100% ${row}px`,
          paddingInline: SIDE,
        }}
      >
        {items.map((item) => {
          const open = selected === item.id;
          const s = item.spineWidth;
          const coverW = coverWidth(item) * (height / COVER_H);
          const pulledW = coverW * pullScale;
          const flatLeft = s / 2 + tx - pulledW / 2;
          const flatTop = -(pulledH - height) / 2;
          return (
            <li
              key={item.id}
              data-shelf-item={item.id}
              className="relative shrink-0"
              style={{
                width: s,
                height,
                zIndex: open ? 11 : raised.includes(item.id) ? 10 : undefined,
                perspective: PERSPECTIVE,
                perspectiveOrigin: `${s / 2 + (open ? tx : 0)}px 50%`,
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
                  opacity: open && settled ? 0 : 1,
                  transform: open
                    ? `translateX(${tx}px) translateZ(${-s / 2 + PERSPECTIVE * (1 - 1 / pullScale)}px) rotateY(-90deg)`
                    : `translateX(0px) translateZ(${-coverW / 2 + (lifted === item.id ? 45 : 0)}px) rotateY(0deg)`,
                }}
              >
                <button
                  type="button"
                  data-shelf-spine={item.id}
                  aria-label={item.label}
                  aria-expanded={open}
                  tabIndex={!open && current === item.id ? 0 : -1}
                  onPointerEnter={() => setLifted(item.id)}
                  onPointerLeave={() => setLifted(undefined)}
                  onFocus={() => setLifted(item.id)}
                  onBlur={() => setLifted(undefined)}
                  onClick={() => pull(item.id)}
                  className="absolute inset-0 [backface-visibility:hidden] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
                  style={{ transform: `translateZ(${coverW / 2}px)` }}
                >
                  {item.spineNode ?? <Spine data={item.spine} />}
                </button>
                {/* Seen only while turning; the flat cover below takes over when it settles. */}
                <div
                  aria-hidden
                  inert
                  className="absolute top-0 [backface-visibility:hidden]"
                  style={{
                    width: coverW,
                    height,
                    left: (s - coverW) / 2,
                    transform: `rotateY(90deg) translateZ(${s / 2}px)`,
                  }}
                >
                  <Cover
                    item={item}
                    height={height}
                    openLabel={openLabel}
                    onOpen={() => {}}
                  />
                </div>
              </div>

              <span
                aria-hidden
                className="pointer-events-none absolute -bottom-1 left-1/2 h-2 -translate-x-1/2 rounded-[50%] bg-black/35 blur-[3px]"
                style={{ width: s * 1.2 }}
              />
              {open && settled && (
                <>
                  <div
                    data-shelf-flat={item.id}
                    className="absolute shadow-[0_18px_36px_-12px_rgb(0_0_0/0.5)]"
                    style={{
                      left: flatLeft,
                      top: flatTop,
                      width: pulledW,
                      height: pulledH,
                    }}
                  >
                    <Cover
                      item={item}
                      height={pulledH}
                      openLabel={openLabel}
                      onOpen={() => onOpen(item.id)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => putBack()}
                    className="absolute inline-flex items-center gap-1.5 border border-foreground bg-background px-2 py-1 font-mono text-[0.65rem] uppercase tracking-widest shadow-md hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
                    style={{
                      top: flatTop - 34,
                      right: s - (flatLeft + pulledW),
                    }}
                  >
                    <X className="size-3" aria-hidden />
                    {closeLabel}
                  </button>
                  {item.details && (
                    <div
                      className="absolute animate-in fade-in slide-in-from-left-2 rounded-xs border border-foreground bg-background p-4 shadow-[4px_4px_0_var(--foreground)] duration-300 background-texture motion-reduce:animate-none"
                      style={{
                        top: flatTop,
                        width: DETAILS_W,
                        ...(detailsSide === "right"
                          ? { left: flatLeft + pulledW + earW + DETAILS_GAP }
                          : { right: s - flatLeft + DETAILS_GAP }),
                      }}
                    >
                      {item.details}
                    </div>
                  )}
                </>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
