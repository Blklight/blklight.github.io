"use client";

import { NodeSelection } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/react";
import {
  ArrowDown,
  ArrowUp,
  BookOpenText,
  CopyPlus,
  FileText,
  GripVertical,
  ImageIcon,
  Minus,
  MoreHorizontal,
  Quote,
  StickyNote,
  Terminal,
  Trash2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { CornerMarkers } from "@/components/ui/corner-frame";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  type CellKind,
  cellKind,
  moveBlock,
  openOutput,
  selectCell,
  topBlockPos,
} from "@/features/notebook/cells";
import { cn } from "@/lib/utils";
import { NOTE_COLORS, NOTE_PAPER } from "./filed";

type CellBox = {
  pos: number;
  kind: CellKind;
  top: number;
  left: number;
  width: number;
  height: number;
  n?: number;
};

const ICON: Record<Exclude<CellKind, "code">, ReactNode> = {
  quote: <Quote />,
  image: <ImageIcon />,
  rule: <Minus />,
  subpage: <FileText />,
  note: <StickyNote />,
  source: <BookOpenText />,
};
const TOOL =
  "grid size-6 place-items-center rounded-xs text-muted-foreground outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground";
// The frame sits 10px around the cell, with a strip on top for the menu (cells get the room from `.nb-cell`).
const PAD = 10;
const STRIP = 26;

/** Where each top-level cell is drawn, relative to the editor wrapper; code cells are numbered. */
function measure(editor: Editor, wrapper: HTMLElement): CellBox[] {
  const base = wrapper.getBoundingClientRect();
  const out: CellBox[] = [];
  let code = 0;
  editor.state.doc.forEach((node, offset) => {
    const kind = cellKind(node);
    const el = kind && editor.view.nodeDOM(offset);
    if (!kind || !(el instanceof HTMLElement)) return;
    const r = el.getBoundingClientRect();
    out.push({
      pos: offset,
      kind,
      top: r.top - base.top,
      left: r.left - base.left,
      width: r.width,
      height: r.height,
      n: kind === "code" ? ++code : undefined,
    });
  });
  return out;
}

/**
 * Over a notebook page's editor: each cell's mark in the gutter (`[n]` on code, an icon on the rest), its grip
 * (drag to move) and menu, and the corner frame on the cell holding the selection. Text is left alone.
 */
export function CellLayer({ editor }: { editor: Editor }) {
  const t = useTranslations("notebook.cells");
  const [cells, setCells] = useState<CellBox[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [engaged, setEngaged] = useState(false);
  const [menu, setMenu] = useState<number | null>(null);
  const [said, setSaid] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = editor.view.dom.closest<HTMLElement>(".editor-wrapper");
    if (!wrapper) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (editor.isDestroyed) return;
        setCells(measure(editor, wrapper));
        const pos = topBlockPos(editor.state);
        setActive(
          pos !== null && cellKind(editor.state.doc.nodeAt(pos)) ? pos : null,
        );
      });
    };
    const onFocus = () => setEngaged(true);
    const onBlur = ({ event }: { event: FocusEvent }) => {
      if (!rootRef.current?.contains(event.relatedTarget as Node))
        setEngaged(false);
    };
    const onMove = (e: MouseEvent) => {
      const y = e.clientY - wrapper.getBoundingClientRect().top;
      setHovered(
        measure(editor, wrapper).find(
          (c) => y >= c.top - PAD - STRIP && y <= c.top + c.height + PAD,
        )?.pos ?? null,
      );
    };
    const onLeave = () => setHovered(null);
    const observer = new ResizeObserver(update);
    observer.observe(editor.view.dom);
    editor.on("transaction", update);
    editor.on("focus", onFocus);
    editor.on("blur", onBlur);
    wrapper.addEventListener("mousemove", onMove);
    wrapper.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", update);
    update();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      editor.off("transaction", update);
      editor.off("focus", onFocus);
      editor.off("blur", onBlur);
      wrapper.removeEventListener("mousemove", onMove);
      wrapper.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", update);
    };
  }, [editor]);

  const current = engaged || menu !== null ? active : null;
  const index = cells.findIndex((c) => c.pos === current);
  const announce =
    index >= 0
      ? t("announce", {
          kind: t(`kinds.${cells[index].kind}`),
          index: index + 1,
          total: cells.length,
        })
      : "";
  useEffect(() => setSaid(announce), [announce]);

  const paint = (cell: CellBox, color: string) =>
    editor
      .chain()
      .command(({ tr }) => {
        tr.setNodeAttribute(cell.pos, "color", color);
        return true;
      })
      .run();

  const act = (
    cell: CellBox,
    what: "up" | "down" | "copy" | "delete" | "note",
  ) => {
    const node = editor.state.doc.nodeAt(cell.pos);
    if (!node) return;
    selectCell(editor, cell.pos);
    if (what === "up" || what === "down")
      moveBlock(editor, what === "up" ? -1 : 1);
    if (what === "copy")
      editor
        .chain()
        .insertContentAt(cell.pos + node.nodeSize, node.toJSON())
        .focus()
        .run();
    if (what === "note")
      editor
        .chain()
        .insertContentAt(cell.pos + node.nodeSize, {
          type: "note",
          attrs: { color: "amarelo" },
          content: [{ type: "paragraph" }],
        })
        .focus()
        .run();
    if (what === "delete")
      editor
        .chain()
        .deleteRange({ from: cell.pos, to: cell.pos + node.nodeSize })
        .focus()
        .run();
  };

  const dragStart = (cell: CellBox) => (event: React.DragEvent) => {
    const { state, view } = editor;
    view.dispatch(
      state.tr.setSelection(NodeSelection.create(state.doc, cell.pos)),
    );
    view.dragging = { slice: view.state.selection.content(), move: true };
    const el = view.nodeDOM(cell.pos);
    if (el instanceof HTMLElement) event.dataTransfer.setDragImage(el, 0, 0);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData(
      "text/plain",
      view.state.doc.nodeAt(cell.pos)?.textContent ?? "",
    );
  };

  if (!editor.isEditable) return null;
  return (
    <div ref={rootRef}>
      <p aria-live="polite" className="sr-only">
        {said}
      </p>
      {cells.map((cell) => {
        const on = current === cell.pos;
        const tools = on || hovered === cell.pos || menu === cell.pos;
        const kind = t(`kinds.${cell.kind}`);
        // Notes and sources keep the menu beside their tab; other cells get a strip above.
        const strip =
          cell.kind === "note" || cell.kind === "source" ? 0 : STRIP;
        return (
          <div key={cell.pos}>
            <div
              aria-hidden={!tools}
              className="absolute z-20 hidden w-11 flex-col items-end gap-0.5 md:flex"
              style={{ top: cell.top, left: cell.left - 56 }}
            >
              <span
                aria-hidden
                className={cn(
                  "flex h-6 items-center font-mono text-xs tabular-nums [&_svg]:size-4",
                  on ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {cell.kind === "code" ? `[${cell.n}]` : ICON[cell.kind]}
              </span>
              <button
                type="button"
                draggable
                tabIndex={tools ? 0 : -1}
                aria-label={t("grip", { kind })}
                title={t("gripHint")}
                onDragStart={dragStart(cell)}
                className={cn(
                  TOOL,
                  "cursor-grab transition-opacity active:cursor-grabbing",
                  tools ? "opacity-100" : "pointer-events-none opacity-0",
                )}
              >
                <GripVertical className="size-4" />
              </button>
            </div>
            {on && (
              <div
                aria-hidden
                className="pointer-events-none absolute z-10"
                style={{
                  top: cell.top - PAD - strip,
                  left: cell.left - PAD,
                  width: cell.width + PAD * 2,
                  height: cell.height + PAD * 2 + strip,
                }}
              >
                <CornerMarkers
                  cornerSize="sm"
                  color="var(--foreground)"
                  cornerOpacity={1}
                />
              </div>
            )}
            <div
              className={cn(
                "absolute z-20 transition-opacity",
                tools ? "opacity-100" : "pointer-events-none opacity-0",
              )}
              style={{
                top: strip ? cell.top - strip - 4 : cell.top + 4,
                left: cell.left + cell.width - 24,
              }}
            >
              <DropdownMenu
                open={menu === cell.pos}
                onOpenChange={(open) => setMenu(open ? cell.pos : null)}
              >
                <DropdownMenuTrigger
                  aria-label={t("menu", { kind })}
                  tabIndex={tools ? 0 : -1}
                  className={cn(
                    TOOL,
                    "data-popup-open:bg-foreground data-popup-open:text-background",
                  )}
                >
                  <MoreHorizontal className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-64 rounded-xs font-mono text-xs"
                >
                  <DropdownMenuItem onClick={() => act(cell, "up")}>
                    <ArrowUp /> {t("moveUp")}{" "}
                    <DropdownMenuShortcut>Alt ↑</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => act(cell, "down")}>
                    <ArrowDown /> {t("moveDown")}{" "}
                    <DropdownMenuShortcut>Alt ↓</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => act(cell, "copy")}>
                    <CopyPlus /> {t("duplicate")}
                  </DropdownMenuItem>
                  {cell.kind === "code" && (
                    <DropdownMenuItem
                      onClick={() => openOutput(editor, cell.pos)}
                    >
                      <Terminal /> {t("output")}{" "}
                      <DropdownMenuShortcut>Ctrl ↵</DropdownMenuShortcut>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => act(cell, "note")}>
                    <StickyNote /> {t("noteBelow")}
                  </DropdownMenuItem>
                  {cell.kind === "note" && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuGroup>
                        <DropdownMenuLabel>{t("color")}</DropdownMenuLabel>
                        <DropdownMenuRadioGroup
                          // A moved note leaves its old place empty while the menu closes.
                          value={
                            editor.state.doc.nodeAt(cell.pos)?.attrs.color ?? ""
                          }
                          onValueChange={(color) => paint(cell, color)}
                        >
                          {NOTE_COLORS.map((color) => (
                            <DropdownMenuRadioItem key={color} value={color}>
                              <span
                                aria-hidden
                                className={cn(
                                  NOTE_PAPER[color].tab,
                                  "size-3.5 rounded-xs border border-foreground/30",
                                )}
                              />
                              {t(`colors.${color}`)}
                            </DropdownMenuRadioItem>
                          ))}
                        </DropdownMenuRadioGroup>
                      </DropdownMenuGroup>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => act(cell, "delete")}
                  >
                    <Trash2 /> {t("delete")}{" "}
                    <DropdownMenuShortcut>Del</DropdownMenuShortcut>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        );
      })}
    </div>
  );
}
