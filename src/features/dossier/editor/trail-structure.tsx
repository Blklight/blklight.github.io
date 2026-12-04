"use client";

import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { typeKey } from "@/components/feed/cards/card-theme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Panel } from "@/features/invoices/components/ui";
import { cn } from "@/lib/utils";
import {
  createTrailSection,
  deleteTrailSection,
  removeTrailChapter,
  reorderTrail,
  type TrailBook,
  updateTrailChapter,
  updateTrailSection,
} from "../api";
import { flattenOrder, groupChapters, moveChapter } from "../trail-order";

/** Tab colors: the API takes #rrggbb or oklch(L C H). */
export const TAB_COLORS = [
  "oklch(0.72 0.15 250)",
  "oklch(0.75 0.16 60)",
  "oklch(0.7 0.14 150)",
  "oklch(0.68 0.17 330)",
  "oklch(0.7 0.16 25)",
  "oklch(0.74 0.12 200)",
  "oklch(0.66 0.15 290)",
  "oklch(0.8 0.15 115)",
];

type Chapter = TrailBook["chapters"][number];
type Run = (edit: () => Promise<unknown>) => Promise<void>;

/** Tabs and their documents: rename, color, reorder (buttons, keyboard or drag) and remove. */
export function TrailStructure({ book, run }: { book: TrailBook; run: Run }) {
  const t = useTranslations("trailEditor");
  const tk = useTranslations("kinds");
  const groups = groupChapters(book.sections, book.chapters);
  const sections = [...book.sections].sort((a, b) => a.position - b.position);
  const [dragging, setDragging] = useState<string>();

  const titleOf = (sectionId: string | null) =>
    sections.find((s) => s.id === sectionId)?.title ?? t("loose");

  /** Moves a chapter to a tab (and place in it), saving its tab and the new reading order. */
  const place = (chapter: Chapter, sectionId: string | null, index: number) =>
    run(async () => {
      if ((chapter.sectionId ?? null) !== sectionId) {
        await updateTrailChapter(book.id, chapter.id, { sectionId });
      }
      const moved = moveChapter(groups, chapter.id, sectionId, index);
      await reorderTrail(book.id, flattenOrder(moved));
    });

  const swapSections = (i: number, j: number) => {
    const a = sections[i];
    const b = sections[j];
    if (!a || !b) return;
    return run(() =>
      Promise.all([
        updateTrailSection(book.id, a.id, { position: b.position }),
        updateTrailSection(book.id, b.id, { position: a.position }),
      ]),
    );
  };

  const dropOn = (sectionId: string | null, index: number) => {
    const chapter = book.chapters.find((c) => c.id === dragging);
    setDragging(undefined);
    if (chapter) place(chapter, sectionId, index);
  };

  return (
    <Panel index="02" title={t("structure")} hint={t("structureHint")}>
      <div className="flex flex-col gap-6">
        {groups.map((group) => {
          const sIndex = sections.findIndex((s) => s.id === group.sectionId);
          const section = sections[sIndex];
          if (!section && group.chapters.length === 0 && sections.length > 0)
            return null;
          return (
            <section
              key={group.sectionId ?? "_loose"}
              aria-label={titleOf(group.sectionId)}
              className={cn(
                "border-l-4 pl-3",
                dragging && "outline-1 outline-dashed outline-foreground/30",
              )}
              style={{ borderColor: section?.color ?? "var(--border)" }}
              onDragOver={(e) => dragging && e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                dropOn(group.sectionId, group.chapters.length);
              }}
            >
              {section ? (
                <div className="flex flex-wrap items-center gap-2 pb-2">
                  <Input
                    key={`${section.id}-${section.title}`}
                    aria-label={t("tabTitle")}
                    defaultValue={section.title}
                    className="h-8 max-w-64 font-mono text-sm font-bold"
                    onBlur={(e) => {
                      const title = e.target.value.trim();
                      if (title && title !== section.title)
                        run(() =>
                          updateTrailSection(book.id, section.id, { title }),
                        );
                    }}
                  />
                  <div
                    role="radiogroup"
                    aria-label={t("tabColor")}
                    className="flex gap-1"
                  >
                    {TAB_COLORS.map((color, i) => (
                      // biome-ignore lint/a11y/useSemanticElements: color swatches as a radio group
                      <button
                        key={color}
                        type="button"
                        role="radio"
                        aria-checked={section.color === color}
                        aria-label={t("color", { n: i + 1 })}
                        onClick={() =>
                          run(() =>
                            updateTrailSection(book.id, section.id, { color }),
                          )
                        }
                        className={cn(
                          "size-5 rounded-xs border border-foreground/30",
                          section.color === color &&
                            "outline-2 outline-offset-1 outline-foreground",
                        )}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <div className="ml-auto flex gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={t("tabUp")}
                      disabled={sIndex === 0}
                      onClick={() => swapSections(sIndex, sIndex - 1)}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={t("tabDown")}
                      disabled={sIndex === sections.length - 1}
                      onClick={() => swapSections(sIndex, sIndex + 1)}
                    >
                      <ArrowDown />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={t("tabRemove")}
                      onClick={() =>
                        run(() => deleteTrailSection(book.id, section.id))
                      }
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="pb-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  {t("loose")}
                </p>
              )}

              {group.chapters.length === 0 ? (
                <p className="py-2 text-sm text-muted-foreground">
                  {t("emptyTab")}
                </p>
              ) : (
                <ol className="divide-y divide-foreground/10">
                  {group.chapters.map((chapter, i) => (
                    <li
                      key={chapter.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "move";
                        setDragging(chapter.id);
                      }}
                      onDragEnd={() => setDragging(undefined)}
                      onDragOver={(e) => dragging && e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        dropOn(group.sectionId, i);
                      }}
                      className={cn(
                        "grid grid-cols-[auto_1fr_auto] gap-x-2 gap-y-1 py-2",
                        dragging === chapter.id && "opacity-40",
                      )}
                    >
                      <GripVertical
                        aria-hidden
                        className="mt-1 size-4 cursor-grab text-muted-foreground"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {chapter.document.title}
                        </p>
                        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                          {tk(`${typeKey(chapter.document.typeName)}.label`)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <select
                          aria-label={t("moveTo")}
                          value={group.sectionId ?? ""}
                          onChange={(e) =>
                            place(
                              chapter,
                              e.target.value || null,
                              Number.MAX_SAFE_INTEGER,
                            )
                          }
                          className="h-8 max-w-36 rounded-xs border border-border bg-background px-1 text-xs"
                        >
                          {sections.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.title}
                            </option>
                          ))}
                          <option value="">{t("loose")}</option>
                        </select>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={t("up")}
                          disabled={i === 0}
                          onClick={() => place(chapter, group.sectionId, i - 1)}
                        >
                          <ArrowUp />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={t("down")}
                          disabled={i === group.chapters.length - 1}
                          onClick={() => place(chapter, group.sectionId, i + 1)}
                        >
                          <ArrowDown />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={t("remove")}
                          onClick={() =>
                            run(() => removeTrailChapter(book.id, chapter.id))
                          }
                        >
                          <Trash2 />
                        </Button>
                      </div>
                      <Textarea
                        key={`${chapter.id}-${chapter.introText ?? ""}`}
                        aria-label={t("intro", {
                          title: chapter.document.title,
                        })}
                        placeholder={t("introPlaceholder")}
                        defaultValue={chapter.introText ?? ""}
                        rows={1}
                        maxLength={1000}
                        className="col-start-2 col-end-4 min-h-8 text-sm"
                        onBlur={(e) => {
                          const introText = e.target.value.trim() || null;
                          if (introText !== (chapter.introText ?? null))
                            run(() =>
                              updateTrailChapter(book.id, chapter.id, {
                                introText,
                              }),
                            );
                        }}
                      />
                    </li>
                  ))}
                </ol>
              )}
            </section>
          );
        })}
        <Button
          type="button"
          variant="outline"
          className="self-start"
          onClick={() =>
            run(() =>
              createTrailSection(book.id, {
                title: t("newTabTitle", { n: sections.length + 1 }),
                color: TAB_COLORS[sections.length % TAB_COLORS.length] ?? null,
              }),
            )
          }
        >
          <Plus />
          {t("newTab")}
        </Button>
      </div>
    </Panel>
  );
}
