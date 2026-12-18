"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Plus, X } from "lucide-react";
import { Reorder } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { DESK_PAPER } from "@/components/binding/desk-paper";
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
import { ownBookKey } from "../editor/use-book-actions";

type Run = (edit: () => Promise<unknown>) => Promise<void>;
export type Band = "front" | "body" | "back";

const FRONT: SectionKind[] = ["dedication", "epigraph", "preface"];
const BACK: SectionKind[] = ["afterword", "acknowledgements", "about"];

/** Whether TipTap JSON holds any text (an image alone counts too). */
export function hasText(node: unknown): boolean {
  if (!node || typeof node !== "object") return false;
  const n = node as { type?: string; text?: string; content?: unknown[] };
  if (n.type === "image") return true;
  if (n.text?.trim()) return true;
  return Array.isArray(n.content) && n.content.some(hasText);
}

/** Where each section sits: before the first chapter, from the first to the last chapter, or after it. */
export function sectionBands(sections: BookSection[]): Band[] {
  const first = sections.findIndex((s) => s.kind === "chapter");
  const last = sections.findLastIndex((s) => s.kind === "chapter");
  return sections.map((_, i) =>
    first < 0 || i < first ? "front" : i <= last ? "body" : "back",
  );
}

/**
 * The book's flatplan: a page per section in reading order. Drag a page, or
 * Alt+←/→ on it, to move it; click it to write it; "+" adds one.
 */
export function Flatplan({
  book,
  run,
  onOpen,
  onAdd,
  onAddPublished,
  onRemove,
}: {
  book: BookFull;
  run: Run;
  onOpen: (section: BookSection) => void;
  onAdd: (kind: SectionKind) => void;
  onAddPublished: () => void;
  onRemove: (section: BookSection) => void;
}) {
  const t = useTranslations("bookDesk.flatplan");
  const tk = useTranslations("book.kinds");
  const sorted = [...book.chapters].sort((a, b) => a.position - b.position);
  const serverOrder = sorted.map((s) => s.id).join();
  const [order, setOrder] = useState(() => sorted.map((s) => s.id));
  const queryClient = useQueryClient();
  const inFlight = useRef(0);
  const latest = useRef<string[]>([]);
  const chain = useRef<Promise<unknown>>(Promise.resolve());
  useEffect(() => {
    if (inFlight.current === 0)
      setOrder(serverOrder.split(",").filter(Boolean));
  }, [serverOrder]);
  const byId = new Map(sorted.map((s) => [s.id, s]));
  const sections = order.flatMap((id) => byId.get(id) ?? []);
  const bands = sectionBands(sections);
  const hasToc = sorted.some((s) => s.kind === "toc");
  let chapterNo = 0;

  // Moves go out one at a time and only the newest order is sent, so a
  // slower older reply can't put the pages back while the author moves on.
  const commit = (next: string[]) => {
    latest.current = next;
    inFlight.current += 1;
    chain.current = chain.current
      .then(() =>
        latest.current === next
          ? run(() => reorderChapters(book.id, next))
          : undefined,
      )
      .finally(() => {
        inFlight.current -= 1;
        const saved = queryClient.getQueryData<BookFull>(ownBookKey(book.id));
        if (inFlight.current === 0 && saved)
          setOrder(
            [...saved.chapters]
              .sort((a, b) => a.position - b.position)
              .map((s) => s.id),
          );
      });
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
    <section aria-label={t("label")} className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-muted-foreground">
          {t("label")} · {t("hint")}
        </p>
        <p className="font-mono text-[0.65rem] uppercase tracking-[0.3em] text-muted-foreground">
          {t("count", { count: sections.length })}
        </p>
      </div>
      {/* The shelf's niche (textured back, depth at the top), without its boards. */}
      <div className="background-texture relative flex items-start gap-4 overflow-x-auto rounded-xs bg-muted/50 px-6 pt-8 pb-6 shadow-[inset_0_16px_24px_-16px_rgb(0_0_0/0.35),inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_12%,transparent)]">
        <Reorder.Group
          as="ol"
          axis="x"
          values={order}
          onReorder={setOrder}
          className="flex items-start gap-4"
        >
          {sections.map((section, i) => {
            const kindLabel = tk(section.kind);
            const title = sectionTitle(section);
            const name = title ? `${kindLabel}: ${title}` : kindLabel;
            const number = section.kind === "chapter" ? ++chapterNo : undefined;
            const empty =
              section.kind !== "toc" &&
              !section.document &&
              !hasText(section.content);
            return (
              <Reorder.Item
                key={section.id}
                value={section.id}
                onDragEnd={() => order.join() !== serverOrder && commit(order)}
                className={cn(
                  "relative flex w-28 shrink-0 cursor-grab flex-col items-center gap-2 active:cursor-grabbing",
                  i > 0 &&
                    bands[i] !== bands[i - 1] &&
                    "ml-3 before:absolute before:-left-[1.125rem] before:inset-y-0 before:w-px before:bg-foreground/30",
                )}
              >
                <button
                  type="button"
                  aria-label={name}
                  onClick={() => onOpen(section)}
                  onKeyDown={(e) => {
                    if (!e.altKey) return;
                    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                      e.preventDefault();
                      move(section.id, e.key === "ArrowLeft" ? -1 : 1);
                    }
                  }}
                  className={cn(
                    "relative h-36 w-28 overflow-hidden border border-foreground/15 p-3 text-left shadow-[0_6px_14px_-8px_rgb(0_0_0/0.4)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-solid focus-visible:outline-foreground",
                    DESK_PAPER,
                    empty && "opacity-55",
                  )}
                >
                  <Thumb
                    section={section}
                    number={number}
                    title={title}
                    sections={sections}
                    kindLabel={kindLabel}
                    kindOf={(k) => tk(k)}
                    empty={empty ? t("empty") : undefined}
                  />
                </button>
                <span className="w-full truncate text-center font-mono text-[0.55rem] uppercase tracking-[0.2em] text-muted-foreground">
                  {section.kind === "toc"
                    ? `${kindLabel} · ${t("auto")}`
                    : number
                      ? t("chapterNo", { n: number })
                      : kindLabel}
                </span>
                <button
                  type="button"
                  aria-label={t("remove", { title: title || kindLabel })}
                  onClick={() => onRemove(section)}
                  className="absolute -top-2 -right-2 grid size-5 place-items-center border border-foreground bg-background opacity-0 group-hover:opacity-100 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground [li:hover_&]:opacity-100"
                >
                  <X className="size-3" aria-hidden />
                </button>
              </Reorder.Item>
            );
          })}
        </Reorder.Group>
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={t("add")}
            className="grid h-36 w-28 shrink-0 place-items-center border border-dashed border-foreground text-foreground hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-solid focus-visible:outline-foreground"
          >
            <span className="flex flex-col items-center gap-2">
              <Plus className="size-5" aria-hidden />
              <span className="font-mono text-[0.55rem] uppercase tracking-[0.2em]">
                {t("add")}
              </span>
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="bottom" align="start" className="w-64">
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
    </section>
  );
}

/** A page in miniature, drawn like its first page in the reader. */
function Thumb({
  section,
  number,
  title,
  sections,
  kindLabel,
  kindOf,
  empty,
}: {
  section: BookSection;
  number?: number;
  title: string;
  sections: BookSection[];
  kindLabel: string;
  kindOf: (kind: SectionKind) => string;
  empty?: string;
}) {
  const line = <span className="mt-1.5 block h-[3px] bg-current opacity-15" />;
  if (section.kind === "toc")
    return (
      <span className="block font-book text-[7px] leading-tight">
        <span className="block text-center font-mono text-[5px] tracking-[0.2em] opacity-60">
          {kindLabel.toUpperCase()}
        </span>
        <span className="mt-2 block">
          {sections
            .filter((s) => s.kind !== "toc")
            .slice(0, 7)
            .map((s) => (
              <span
                key={s.id}
                className={cn(
                  "block truncate border-b border-current/15 py-px",
                  s.kind !== "chapter" && "italic",
                )}
              >
                {sectionTitle(s) || kindOf(s.kind)}
              </span>
            ))}
        </span>
      </span>
    );
  if (section.kind === "dedication" || section.kind === "epigraph")
    return (
      <span className="block pt-8 text-center font-book text-[8px] italic leading-snug">
        {empty ?? (title || kindLabel)}
      </span>
    );
  return (
    <span className="block">
      <span className="block text-center font-mono text-[5px] tracking-[0.2em] opacity-60">
        {number
          ? `${kindLabel.toUpperCase()} ${number}`
          : kindLabel.toUpperCase()}
      </span>
      <span className="mt-2 mb-2 block text-center font-book text-[10px] font-bold leading-tight">
        {title || kindLabel}
      </span>
      {empty ? (
        <span className="block pt-3 text-center text-[7px] opacity-70">
          {empty}
        </span>
      ) : (
        <>
          {line}
          {line}
          {line}
          <span className="mt-1.5 block h-[3px] w-3/5 bg-current opacity-15" />
        </>
      )}
    </span>
  );
}
