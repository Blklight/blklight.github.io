"use client";

import { ArrowDown, ArrowUp, GripVertical, Plus, X } from "lucide-react";
import { Reorder, useDragControls } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { BookCover } from "@/components/binding/book-cover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { SectionKind } from "@/types/api.types";
import {
  type BookFull,
  type BookSection,
  reorderChapters,
  sectionTitle,
} from "../api";

export type DeskPane = "details" | "cover" | string;

type Run = (edit: () => Promise<unknown>) => Promise<void>;

const FRONT: SectionKind[] = ["dedication", "epigraph", "preface"];
const BACK: SectionKind[] = ["afterword", "acknowledgements", "about"];

const item =
  "flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-foreground/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground";

/**
 * The book's spine on the desk: its cover, its details, then its sections in
 * reading order (drag or the arrows to move them), and the menu that adds one.
 */
export function SectionRail({
  book,
  pane,
  onPane,
  onAdd,
  onAddPublished,
  onRemove,
  run,
}: {
  book: BookFull;
  pane: DeskPane;
  onPane: (pane: DeskPane) => void;
  onAdd: (kind: SectionKind) => void;
  onAddPublished: () => void;
  onRemove: (section: BookSection) => void;
  run: Run;
}) {
  const t = useTranslations("bookEditor");
  const tk = useTranslations("book.kinds");
  const sections = [...book.chapters].sort((a, b) => a.position - b.position);
  const serverOrder = sections.map((s) => s.id).join();
  const [order, setOrder] = useState(() => sections.map((s) => s.id));
  useEffect(
    () => setOrder(serverOrder.split(",").filter(Boolean)),
    [serverOrder],
  );
  const byId = new Map(sections.map((s) => [s.id, s]));
  const hasToc = sections.some((s) => s.kind === "toc");

  const commit = (next: string[]) => {
    if (next.join() !== serverOrder) run(() => reorderChapters(book.id, next));
  };
  const move = (id: string, by: number) => {
    const at = order.indexOf(id);
    const to = at + by;
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    [next[at], next[to]] = [next[to], next[at]];
    setOrder(next);
    commit(next);
  };

  return (
    <nav aria-label={t("deskNav")} className="flex flex-col gap-4">
      <button
        type="button"
        onClick={() => onPane("cover")}
        aria-current={pane === "cover" ? "true" : undefined}
        className={cn(
          "group relative mx-auto block w-32 overflow-hidden shadow-md outline-offset-4 aria-[current=true]:outline-2 aria-[current=true]:outline-solid aria-[current=true]:outline-foreground",
        )}
        style={{ aspectRatio: "630 / 808" }}
      >
        <span className="sr-only">{t("openCover")}</span>
        <span
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 block origin-top-left"
          style={{ width: 630, height: 808, transform: "scale(0.2032)" }}
        >
          <BookCover
            cover={{
              title: book.title || t("untitled"),
              author: book.author.displayName || book.author.username,
              imageUrl: book.coverImageUrl,
              eyebrow: book.category?.name,
            }}
            style={book.coverStyle}
          />
        </span>
      </button>

      <button
        type="button"
        onClick={() => onPane("details")}
        aria-current={pane === "details" ? "true" : undefined}
        className={cn(
          item,
          "border border-foreground/15 font-mono text-xs uppercase tracking-widest aria-[current=true]:bg-foreground aria-[current=true]:text-background",
        )}
      >
        {t("details")}
      </button>

      <div className="border border-foreground/15">
        <p className="border-b border-foreground/15 px-3 py-2 font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
          {t("sections")}
        </p>
        <Reorder.Group
          axis="y"
          values={order}
          onReorder={setOrder}
          className="divide-y divide-foreground/10"
        >
          {order.map((id, i) => {
            const section = byId.get(id);
            if (!section) return null;
            return (
              <SectionRow
                key={id}
                section={section}
                current={pane === id}
                first={i === 0}
                last={i === order.length - 1}
                label={sectionTitle(section) || tk(section.kind)}
                kindLabel={tk(section.kind)}
                onOpen={() => onPane(id)}
                onMove={(by) => move(id, by)}
                onDrop={() => commit(order)}
                onRemove={() => onRemove(section)}
              />
            );
          })}
        </Reorder.Group>
        <DropdownMenu>
          <DropdownMenuTrigger
            className={cn(
              item,
              "border-t border-foreground/15 font-mono text-xs uppercase tracking-widest",
            )}
          >
            <Plus className="size-3.5" aria-hidden />
            {t("addSection")}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-60">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => onAdd("chapter")}>
                {t("newChapter")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onAddPublished}>
                {t("addPublished")}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t("frontMatter")}</DropdownMenuLabel>
              {FRONT.map((kind) => (
                <DropdownMenuItem key={kind} onClick={() => onAdd(kind)}>
                  {tk(kind)}
                </DropdownMenuItem>
              ))}
              {!hasToc && (
                <DropdownMenuItem onClick={() => onAdd("toc")}>
                  {tk("toc")}
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t("backMatter")}</DropdownMenuLabel>
              {BACK.map((kind) => (
                <DropdownMenuItem key={kind} onClick={() => onAdd(kind)}>
                  {tk(kind)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}

function SectionRow({
  section,
  current,
  first,
  last,
  label,
  kindLabel,
  onOpen,
  onMove,
  onDrop,
  onRemove,
}: {
  section: BookSection;
  current: boolean;
  first: boolean;
  last: boolean;
  label: string;
  kindLabel: string;
  onOpen: () => void;
  onMove: (by: number) => void;
  onDrop: () => void;
  onRemove: () => void;
}) {
  const t = useTranslations("bookEditor");
  const drag = useDragControls();
  const icon =
    "grid size-6 shrink-0 place-items-center text-muted-foreground hover:text-foreground disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground";
  return (
    <Reorder.Item
      value={section.id}
      dragListener={false}
      dragControls={drag}
      onDragEnd={onDrop}
      className={cn(
        "group flex items-center gap-1 bg-background pr-1",
        current && "bg-foreground/5",
      )}
    >
      <span
        aria-hidden
        onPointerDown={(e) => drag.start(e)}
        className="grid h-full w-5 shrink-0 cursor-grab touch-none place-items-center pl-1 text-muted-foreground active:cursor-grabbing"
      >
        <GripVertical className="size-3.5" />
      </span>
      <button
        type="button"
        onClick={onOpen}
        aria-current={current ? "true" : undefined}
        className="min-w-0 flex-1 py-2 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
      >
        <span className="block font-mono text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground">
          {kindLabel}
        </span>
        <span
          className={cn(
            "block truncate text-sm",
            current && "font-semibold",
            section.kind !== "chapter" && "italic",
          )}
        >
          {label}
        </span>
      </button>
      <button
        type="button"
        className={icon}
        disabled={first}
        aria-label={t("up", { title: label })}
        onClick={() => onMove(-1)}
      >
        <ArrowUp className="size-3.5" />
      </button>
      <button
        type="button"
        className={icon}
        disabled={last}
        aria-label={t("down", { title: label })}
        onClick={() => onMove(1)}
      >
        <ArrowDown className="size-3.5" />
      </button>
      <button
        type="button"
        className={icon}
        aria-label={t("remove", { title: label })}
        onClick={onRemove}
      >
        <X className="size-3.5" />
      </button>
    </Reorder.Item>
  );
}
