"use client";

import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { type DragEvent, useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import { cn } from "@/lib/utils";
import {
  addTrailDocument,
  createTrailSection,
  deleteTrailSection,
  getOwnTrail,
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

/** Drag payloads: a chapter being moved, or a document from the list being added. */
export const DRAG_CHAPTER = "application/x-blklight-chapter";
export const DRAG_DOCUMENT = "application/x-blklight-document";

type Chapter = TrailBook["chapters"][number];
type Run = (edit: () => Promise<unknown>) => Promise<void>;

const ICON =
  "inline-flex size-6 items-center justify-center rounded-xs text-muted-foreground hover:bg-foreground/10 hover:text-foreground disabled:opacity-30 [&_svg]:size-3.5";

/**
 * The trail's structure edited as the reader will see it: the dossier's
 * Sumário (memo title, tab labels in their color, numbered ruled rows).
 * Controls show on hover or focus; drag a row to move it, or a document
 * from the list to drop it in place.
 */
export function TrailIndexEditor({ book, run }: { book: TrailBook; run: Run }) {
  const t = useTranslations("trailEditor");
  const groups = groupChapters(book.sections, book.chapters);
  const sections = [...book.sections].sort((a, b) => a.position - b.position);
  const [editingTab, setEditingTab] = useState<string>();
  const [openIntro, setOpenIntro] = useState<string>();
  const [dragging, setDragging] = useState<string>();
  const [dropAt, setDropAt] = useState<string>();
  let number = 0;

  /** Saves a chapter's tab (when it changes) and the reading order with it at `index` of that tab. */
  const place = (chapter: Chapter, sectionId: string | null, index: number) =>
    run(async () => {
      if ((chapter.sectionId ?? null) !== sectionId) {
        await updateTrailChapter(book.id, chapter.id, { sectionId });
      }
      await reorderTrail(
        book.id,
        flattenOrder(moveChapter(groups, chapter.id, sectionId, index)),
      );
    });

  const insert = (
    documentId: string,
    sectionId: string | null,
    index: number,
  ) =>
    run(async () => {
      const added = await addTrailDocument(book.id, documentId, sectionId);
      const fresh = await getOwnTrail(book.id);
      const regrouped = groupChapters(fresh.sections, fresh.chapters);
      await reorderTrail(
        book.id,
        flattenOrder(moveChapter(regrouped, added.id, sectionId, index)),
      );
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

  const accepts = (e: DragEvent) =>
    e.dataTransfer.types.includes(DRAG_CHAPTER) ||
    e.dataTransfer.types.includes(DRAG_DOCUMENT);

  const drop = (e: DragEvent, sectionId: string | null, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    setDropAt(undefined);
    setDragging(undefined);
    const chapterId = e.dataTransfer.getData(DRAG_CHAPTER);
    const documentId = e.dataTransfer.getData(DRAG_DOCUMENT);
    const chapter = book.chapters.find((c) => c.id === chapterId);
    if (chapter) place(chapter, sectionId, index);
    else if (documentId) insert(documentId, sectionId, index);
  };

  return (
    <PaperSurface
      paperColors={null}
      paperTexture={{ type: "none", opacity: 0 }}
      textureStyle={{}}
      grains={["background-texture"]}
      className="rounded-[1rem] border-0 bg-background text-foreground shadow-lg"
      contentClassName="flex flex-col"
    >
      <header className="px-5 pt-6 pb-3">
        <h2 className="text-3xl font-semibold tracking-tight">{t("index")}</h2>
        <div className="mt-3 flex justify-between font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
          <span>Memo — {book.code || "—"}</span>
          <span>{t("documentCount", { count: book.chapters.length })}</span>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {t("structureHint")}
        </p>
      </header>

      <div className="px-5 pb-6 font-mono text-[0.72rem] uppercase">
        {groups.map((group) => {
          const sIndex = sections.findIndex((s) => s.id === group.sectionId);
          const section = sections[sIndex];
          if (!section && group.chapters.length === 0 && sections.length > 0)
            return null;
          const key = group.sectionId ?? "_loose";
          return (
            <section
              key={key}
              aria-label={section?.title ?? t("loose")}
              className={cn(
                "pt-4",
                dropAt === key &&
                  "outline-1 outline-dashed outline-offset-4 outline-foreground/40",
              )}
              onDragOver={(e) => {
                if (!accepts(e)) return;
                e.preventDefault();
                setDropAt(key);
              }}
              onDragLeave={() => setDropAt((k) => (k === key ? undefined : k))}
              onDrop={(e) => drop(e, group.sectionId, group.chapters.length)}
            >
              {section ? (
                <div className="group/tab flex items-center gap-1">
                  <button
                    type="button"
                    aria-expanded={editingTab === section.id}
                    onClick={() =>
                      setEditingTab((id) =>
                        id === section.id ? undefined : section.id,
                      )
                    }
                    className="text-left text-[0.6rem] tracking-[0.2em] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                  >
                    <span
                      className="px-1 py-0.5 text-[oklch(0.18_0_0)] [box-decoration-break:clone]"
                      style={{ background: section.color ?? "var(--muted)" }}
                    >
                      {String(sIndex + 1).padStart(2, "0")} — {section.title}
                    </span>
                    <span className="sr-only"> · {t("editTab")}</span>
                  </button>
                  <span className="ml-auto flex opacity-0 transition-opacity group-focus-within/tab:opacity-100 group-hover/tab:opacity-100">
                    <button
                      type="button"
                      className={ICON}
                      aria-label={t("tabUp")}
                      disabled={sIndex === 0}
                      onClick={() => swapSections(sIndex, sIndex - 1)}
                    >
                      <ArrowUp />
                    </button>
                    <button
                      type="button"
                      className={ICON}
                      aria-label={t("tabDown")}
                      disabled={sIndex === sections.length - 1}
                      onClick={() => swapSections(sIndex, sIndex + 1)}
                    >
                      <ArrowDown />
                    </button>
                    <button
                      type="button"
                      className={ICON}
                      aria-label={t("tabRemove")}
                      onClick={() =>
                        run(() => deleteTrailSection(book.id, section.id))
                      }
                    >
                      <Trash2 />
                    </button>
                  </span>
                </div>
              ) : (
                sections.length > 0 && (
                  <p className="text-[0.6rem] tracking-[0.2em] text-muted-foreground">
                    {t("loose")}
                  </p>
                )
              )}

              {section && editingTab === section.id && (
                <div
                  className="mt-2 flex flex-col gap-2 border-l-2 pl-2 normal-case"
                  style={{ borderColor: section.color ?? undefined }}
                >
                  <Input
                    key={`${section.id}-${section.title}`}
                    aria-label={t("tabTitle")}
                    defaultValue={section.title}
                    maxLength={80}
                    className="h-8 text-sm"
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
                    className="flex flex-wrap gap-1"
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
                </div>
              )}

              {group.chapters.length === 0 ? (
                <p className="border-b-2 border-dashed border-foreground/15 pt-3 pb-1 normal-case text-muted-foreground">
                  {t("emptyTab")}
                </p>
              ) : (
                <ol>
                  {group.chapters.map((chapter, i) => {
                    number += 1;
                    const open = openIntro === chapter.id;
                    return (
                      <li
                        key={chapter.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData(DRAG_CHAPTER, chapter.id);
                          e.dataTransfer.effectAllowed = "move";
                          setDragging(chapter.id);
                        }}
                        onDragEnd={() => {
                          setDragging(undefined);
                          setDropAt(undefined);
                        }}
                        onDragOver={(e) => accepts(e) && e.preventDefault()}
                        onDrop={(e) => drop(e, group.sectionId, i)}
                        className={cn(
                          "group/row",
                          dragging === chapter.id && "opacity-40",
                        )}
                      >
                        <div className="flex items-baseline gap-2 border-b-2 border-foreground/20 pt-3 pb-1 tracking-wider shadow-[0_1px_0_rgb(255_255_255/0.5)] hover:border-foreground/50 dark:shadow-none">
                          <span className="w-6 shrink-0 cursor-grab text-muted-foreground">
                            {number}.
                          </span>
                          <button
                            type="button"
                            aria-expanded={open}
                            onClick={() =>
                              setOpenIntro(open ? undefined : chapter.id)
                            }
                            className="flex-1 text-left leading-snug focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
                          >
                            {chapter.document.title}
                            {chapter.introText && (
                              <span
                                className="ml-1 text-muted-foreground"
                                aria-hidden
                              >
                                ¶
                              </span>
                            )}
                            <span className="sr-only"> · {t("editIntro")}</span>
                          </button>
                          <span className="flex shrink-0 items-center opacity-0 transition-opacity group-focus-within/row:opacity-100 group-hover/row:opacity-100">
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
                              className="h-6 max-w-20 rounded-xs border border-border bg-background px-0.5 text-[0.65rem] normal-case"
                            >
                              {sections.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.title}
                                </option>
                              ))}
                              <option value="">{t("loose")}</option>
                            </select>
                            <button
                              type="button"
                              className={ICON}
                              aria-label={t("up")}
                              disabled={i === 0}
                              onClick={() =>
                                place(chapter, group.sectionId, i - 1)
                              }
                            >
                              <ArrowUp />
                            </button>
                            <button
                              type="button"
                              className={ICON}
                              aria-label={t("down")}
                              disabled={i === group.chapters.length - 1}
                              onClick={() =>
                                place(chapter, group.sectionId, i + 1)
                              }
                            >
                              <ArrowDown />
                            </button>
                            <button
                              type="button"
                              className={ICON}
                              aria-label={t("remove")}
                              onClick={() =>
                                run(() =>
                                  removeTrailChapter(book.id, chapter.id),
                                )
                              }
                            >
                              <X />
                            </button>
                          </span>
                        </div>
                        {open && (
                          <Textarea
                            key={`${chapter.id}-${chapter.introText ?? ""}`}
                            aria-label={t("intro", {
                              title: chapter.document.title,
                            })}
                            placeholder={t("introPlaceholder")}
                            defaultValue={chapter.introText ?? ""}
                            rows={2}
                            maxLength={1000}
                            autoFocus
                            className="mt-1 ml-8 w-[calc(100%-2rem)] text-xs normal-case"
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
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          );
        })}
        <button
          type="button"
          className="mt-5 inline-flex items-center gap-1.5 border border-dashed border-foreground/40 px-2 py-1 text-[0.65rem] tracking-[0.15em] hover:border-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
          onClick={() =>
            run(() =>
              createTrailSection(book.id, {
                title: t("newTabTitle", { n: sections.length + 1 }),
                color: TAB_COLORS[sections.length % TAB_COLORS.length] ?? null,
              }),
            )
          }
        >
          <Plus className="size-3.5" aria-hidden />
          {t("newTab")}
        </button>
      </div>
    </PaperSurface>
  );
}
