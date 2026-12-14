"use client";

import { ArrowDown, ArrowUp, Copy, GripVertical, MoreHorizontal, StickyNote, Trash2 } from "lucide-react";
import { type DragEvent, type KeyboardEvent, type ReactNode, useState } from "react";
import { CornerMarkers } from "@/components/ui/corner-frame";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { NoteBlock } from "./lab-blocks";

export type GutterLook = "icons" | "hover";
/** tabbed: the block has a folder tab, so its top-right corner is free for the menu. */
type Cell = { id: string; label: string; mark: ReactNode; body: ReactNode; tabbed?: boolean };
export type Item = { kind: "text" | "h2"; body: string } | ({ kind: "cell" } & Cell);
type Row = Item & { key: string };
type Drop = "before" | "after";

const GUTTER_BTN = "grid size-6 place-items-center rounded-xs text-muted-foreground outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground";

const focusCell = (key: string) => document.querySelector<HTMLElement>(`[data-cell="${key}"]`)?.focus();

function move(rows: Row[], key: string, target: string, drop: Drop) {
  if (key === target) return rows;
  const moving = rows.find((r) => r.key === key);
  if (!moving) return rows;
  const rest = rows.filter((r) => r.key !== key);
  const at = rest.findIndex((r) => r.key === target) + (drop === "after" ? 1 : 0);
  return [...rest.slice(0, at), moving, ...rest.slice(at)];
}

type RowProps = {
  row: Row & { kind: "cell" };
  active: boolean;
  gutter: GutterLook;
  hit?: Drop;
  dragging: boolean;
  onSelect: () => void;
  onKey: (e: KeyboardEvent<HTMLDivElement>) => void;
  onAct: (act: "up" | "down" | "copy" | "note" | "delete") => void;
  drag: { start: (e: DragEvent) => void; end: () => void; over: (e: DragEvent<HTMLDivElement>) => void; drop: (e: DragEvent<HTMLDivElement>) => void };
};

/**
 * A block that isn't running text: selectable as a whole, framed by corner marks when active.
 * The gutter hangs in the paper's margin: its mark, then the grip (drag) and the cell menu.
 */
function CellRow({ row, active, gutter, hit, dragging, onSelect, onKey, onAct, drag }: RowProps) {
  const tools = active ? "opacity-100" : "opacity-0 group-hover/cell:opacity-100 group-focus-within/cell:opacity-100";
  return (
    <div
      role="group"
      aria-label={row.label}
      aria-roledescription="célula"
      data-cell={row.key}
      tabIndex={0}
      onFocus={(e) => e.target === e.currentTarget && onSelect()}
      onClick={onSelect}
      onKeyDown={onKey}
      onDragOver={drag.over}
      onDrop={drag.drop}
      className={cn(
        "group/cell relative mb-8 outline-none md:-ml-14 md:grid md:grid-cols-[3.5rem_minmax(0,1fr)]",
        dragging && "opacity-40",
        hit === "before" && "before:absolute before:-top-4 before:right-0 before:left-0 before:h-0.5 before:bg-foreground md:before:left-14",
        hit === "after" && "after:absolute after:right-0 after:-bottom-4 after:left-0 after:h-0.5 after:bg-foreground md:after:left-14",
      )}
    >
      <span className={cn("hidden flex-col items-end gap-1 pr-3 md:flex", row.tabbed ? "mt-8" : "pt-8")}>
        <span
          aria-hidden
          className={cn(
            "flex h-6 items-center font-mono text-xs tabular-nums transition-opacity [&_svg]:size-4",
            active ? "text-foreground" : "text-muted-foreground",
            gutter === "hover" && !active && "opacity-0 group-hover/cell:opacity-100",
          )}
        >
          {row.mark}
        </span>
        <span className={cn("flex flex-col items-end gap-0.5 transition-opacity", tools)}>
          <button type="button" draggable onDragStart={drag.start} onDragEnd={drag.end} aria-label={`Arrastar ${row.label}`} title="Arrastar · Alt+↑/↓" className={cn(GUTTER_BTN, "cursor-grab active:cursor-grabbing")}>
            <GripVertical className="size-4" />
          </button>
        </span>
      </span>
      {/* Untabbed blocks get a strip on top for the menu, so it stays inside the corner frame without covering their own actions. */}
      <div className={cn("relative min-w-0", row.tabbed ? "mt-8" : "pt-8")}>
        <div className={cn("absolute top-1 right-0 z-10 transition-opacity", tools)}>
          <DropdownMenu>
            <DropdownMenuTrigger aria-label={`Ações de ${row.label}`} className={cn(GUTTER_BTN, "data-popup-open:bg-foreground data-popup-open:text-background")}>
              <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-xs font-mono text-xs">
              <DropdownMenuItem onClick={() => onAct("up")}>
                <ArrowUp /> Mover para cima <DropdownMenuShortcut>Alt ↑</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAct("down")}>
                <ArrowDown /> Mover para baixo <DropdownMenuShortcut>Alt ↓</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAct("copy")}>
                <Copy /> Duplicar
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAct("note")}>
                <StickyNote /> Nota abaixo
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={() => onAct("delete")}>
                <Trash2 /> Apagar <DropdownMenuShortcut>Del</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {active && <CornerMarkers cornerSize="sm" color="var(--foreground)" cornerOpacity={1} cornerOffset={-10} />}
        {row.body}
      </div>
    </div>
  );
}

/**
 * The page body: text flows, cells stand apart. Cells move by grip or Alt+↑/↓, ↑/↓ walk between them,
 * Del removes, Esc leaves. A live region says where you are.
 */
export function Body({ items, gutter }: { items: Item[]; gutter: GutterLook }) {
  const [rows, setRows] = useState<Row[]>(() => items.map((it, i) => ({ ...it, key: it.kind === "cell" ? it.id : `t${i}` })));
  const [active, setActive] = useState<string>();
  const [dragging, setDragging] = useState<string>();
  const [over, setOver] = useState<{ key: string; drop: Drop }>();
  const [said, setSaid] = useState("");
  const cells = rows.filter((r): r is Row & { kind: "cell" } => r.kind === "cell");

  const say = (list: Row[], key: string) => {
    const c = list.filter((r) => r.kind === "cell");
    const i = c.findIndex((r) => r.key === key);
    const row = c[i];
    if (row?.kind === "cell") setSaid(`${row.label}, célula ${i + 1} de ${c.length}`);
  };
  const select = (key: string) => {
    setActive(key);
    say(rows, key);
  };
  const shift = (key: string, by: -1 | 1) => {
    const i = rows.findIndex((r) => r.key === key);
    const target = rows[i + by];
    if (!target) return;
    const next = move(rows, key, target.key, by < 0 ? "before" : "after");
    setRows(next);
    say(next, key);
    requestAnimationFrame(() => focusCell(key));
  };
  const remove = (key: string) => {
    const i = cells.findIndex((r) => r.key === key);
    const next = cells[i + 1] ?? cells[i - 1];
    setRows((rs) => rs.filter((r) => r.key !== key));
    setSaid("Célula apagada");
    if (next) requestAnimationFrame(() => focusCell(next.key));
  };
  const insertAfter = (key: string, row: Row) => {
    setRows((rs) => {
      const i = rs.findIndex((r) => r.key === key);
      return [...rs.slice(0, i + 1), row, ...rs.slice(i + 1)];
    });
    requestAnimationFrame(() => focusCell(row.key));
  };
  const act = (row: Row & { kind: "cell" }, what: "up" | "down" | "copy" | "note" | "delete") => {
    if (what === "up" || what === "down") return shift(row.key, what === "up" ? -1 : 1);
    if (what === "delete") return remove(row.key);
    const key = `${row.key}-${Date.now()}`;
    if (what === "copy") return insertAfter(row.key, { ...row, key, id: key });
    insertAfter(row.key, {
      kind: "cell",
      key,
      id: key,
      label: "Nota",
      tabbed: true,
      mark: <StickyNote />,
      body: (
        <NoteBlock title="Nota" color="amarelo">
          Nova nota.
        </NoteBlock>
      ),
    });
  };
  const onKey = (row: Row & { kind: "cell" }) => (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const i = cells.findIndex((r) => r.key === row.key);
    const go = (key?: string) => {
      e.preventDefault();
      if (key) focusCell(key);
    };
    if (e.altKey && e.key === "ArrowUp") return go(), shift(row.key, -1);
    if (e.altKey && e.key === "ArrowDown") return go(), shift(row.key, 1);
    if (e.key === "ArrowUp" || e.key === "k") return go(cells[i - 1]?.key);
    if (e.key === "ArrowDown" || e.key === "j") return go(cells[i + 1]?.key);
    if (e.key === "Delete" || e.key === "Backspace") return go(), remove(row.key);
    if (e.key === "Escape") {
      setActive(undefined);
      e.currentTarget.blur();
    }
  };
  const dropZone = (e: DragEvent<HTMLDivElement>): Drop => {
    const r = e.currentTarget.getBoundingClientRect();
    return e.clientY < r.top + r.height / 2 ? "before" : "after";
  };

  return (
    <>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
      {rows.map((row) =>
        row.kind === "cell" ? (
          <CellRow
            key={row.key}
            row={row}
            active={active === row.key}
            gutter={gutter}
            hit={over?.key === row.key && dragging !== row.key ? over.drop : undefined}
            dragging={dragging === row.key}
            onSelect={() => select(row.key)}
            onKey={onKey(row)}
            onAct={(what) => act(row, what)}
            drag={{
              start: (e) => {
                e.dataTransfer.setData("text/plain", row.key);
                e.dataTransfer.effectAllowed = "move";
                setDragging(row.key);
                setActive(row.key);
              },
              end: () => {
                setDragging(undefined);
                setOver(undefined);
              },
              over: (e) => {
                if (!dragging) return;
                e.preventDefault();
                setOver({ key: row.key, drop: dropZone(e) });
              },
              drop: (e) => {
                e.preventDefault();
                if (dragging) {
                  const next = move(rows, dragging, row.key, dropZone(e));
                  setRows(next);
                  say(next, dragging);
                }
                setDragging(undefined);
                setOver(undefined);
              },
            }}
          />
        ) : row.kind === "h2" ? (
          <h2 key={row.key} className="mt-12 mb-4 font-serif text-2xl md:text-3xl">
            {row.body}
          </h2>
        ) : (
          <p key={row.key} className="doc-prose my-4 max-w-prose font-serif">
            {row.body}
          </p>
        ),
      )}
    </>
  );
}
