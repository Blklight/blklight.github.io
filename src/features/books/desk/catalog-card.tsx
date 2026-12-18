"use client";

import { useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { DESK_PAPER } from "@/components/binding/desk-paper";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCategories } from "@/features/documents/queries";
import { useCategoryName } from "@/features/documents/use-category-name";
import { cn } from "@/lib/utils";
import type { BookFace } from "@/types/api.types";
import { type BookFull, updateBook } from "../api";
import { BookDates } from "../book-dates";
import { ownBookKey } from "../editor/use-book-actions";
import type { SaveBook } from "./use-book-save";

const FACES: BookFace[] = ["serif", "sans", "mono"];
const SLUG = /^[a-z0-9-]+$/;
const MAX_TAGS = 5;

const inline =
  "border-b border-dashed border-current hover:border-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground";

/** "Ana Ribeiro" → "Ribeiro, Ana", as a catalogue card files an author. */
function filed(name: string) {
  const words = name.trim().split(/\s+/);
  if (words.length < 2) return name;
  return `${words.at(-1)}, ${words.slice(0, -1).join(" ")}`;
}

/**
 * The book's details set as the catalogue card on a copyright page: category,
 * tags, the book's face and its address are edited where they read. Below,
 * what is still missing to publish, and deleting the book.
 */
export function CatalogCard({
  book,
  save,
  blockers,
  onDelete,
}: {
  book: BookFull;
  save: SaveBook;
  /** What still keeps the book from being published. */
  blockers: string[];
  onDelete: () => void;
}) {
  const categoryName = useCategoryName();
  const t = useTranslations("bookDesk.catalog");
  const categories = useCategories();
  const [categoryId, setCategoryId] = useState(book.category?.id ?? "");
  const [tags, setTags] = useState(book.tags.map((tag) => tag.name));
  const [draftTag, setDraftTag] = useState("");
  const [face, setFace] = useState<BookFace>(book.face);
  const [slug, setSlug] = useState(book.slug);
  const [editingSlug, setEditingSlug] = useState(false);
  const [slugDraft, setSlugDraft] = useState(book.slug);
  const [slugTaken, setSlugTaken] = useState(false);
  const queryClient = useQueryClient();
  const author = book.author.displayName || book.author.username;
  const slugInvalid = !SLUG.test(slugDraft) || slugDraft.length > 100;

  const changeTags = (next: string[]) => {
    setTags(next);
    save({ tags: next });
  };
  const addTag = () => {
    const tag = draftTag.trim().replace(/,$/, "");
    setDraftTag("");
    if (!tag || tags.includes(tag) || tags.length >= MAX_TAGS) return;
    changeTags([...tags, tag]);
  };
  const commitSlug = () => {
    if (slugInvalid) return;
    setEditingSlug(false);
    if (slugDraft === slug) return;
    const previous = slug;
    setSlug(slugDraft);
    setSlugTaken(false);
    updateBook(book.id, { slug: slugDraft })
      .then(() =>
        queryClient.invalidateQueries({ queryKey: ownBookKey(book.id) }),
      )
      .catch(() => {
        setSlug(previous);
        setSlugDraft(previous);
        setSlugTaken(true);
      });
  };

  return (
    <section
      aria-label={t("label")}
      className={cn("flex flex-col border border-foreground p-6", DESK_PAPER)}
    >
      <h2 className="mb-4 font-mono text-[0.65rem] font-normal uppercase tracking-[0.25em] text-muted-foreground">
        {t("label")}
      </h2>
      <div className="font-book text-[1.05rem] leading-relaxed">
        <p>
          {filed(author)}.
          <br />
          <em>{book.title}</em> / {author}. — blklight.dev
          {book.publishedAt && `, ${new Date(book.publishedAt).getFullYear()}`}.
        </p>
        <BookDates
          book={book}
          className="mt-1 font-mono text-[0.65rem] text-muted-foreground"
        />
        <hr className="my-3 border-foreground/15" />
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>1.</span>
          <Select
            items={Object.fromEntries(
              (categories.data ?? []).map((c) => [c.id, categoryName(c)]),
            )}
            value={categoryId || null}
            onValueChange={(v) => {
              const id = (v as string) ?? "";
              setCategoryId(id);
              save({ categoryId: id || null });
            }}
          >
            <SelectTrigger
              aria-label={t("category")}
              className="h-auto border-0 border-b border-dashed border-current p-0 font-book text-[1.05rem] shadow-none"
            >
              <SelectValue placeholder={t("categoryPlaceholder")} />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {(categories.data ?? []).map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {categoryName(c)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>{t("tags")}:</span>
          {tags.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-0.5">
              <span className="underline decoration-dashed underline-offset-4">
                {tag}
              </span>
              <button
                type="button"
                aria-label={t("removeTag", { tag })}
                onClick={() => changeTags(tags.filter((x) => x !== tag))}
                className="grid size-4 place-items-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground"
              >
                <X className="size-3" aria-hidden />
              </button>
            </span>
          ))}
          {tags.length < MAX_TAGS && (
            <input
              aria-label={t("addTag")}
              placeholder={t("addTag")}
              value={draftTag}
              maxLength={30}
              onChange={(e) => setDraftTag(e.target.value)}
              onBlur={addTag}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addTag();
                }
              }}
              className="w-28 border-b border-dashed border-current bg-transparent text-[0.95rem] outline-none placeholder:text-muted-foreground"
            />
          )}
        </div>
        <hr className="my-3 border-foreground/15" />
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">{t("face")}</legend>
          <span aria-hidden>{t("face")}:</span>
          {FACES.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={face === f}
              onClick={() => {
                setFace(f);
                save({ face: f });
              }}
              className="border border-foreground/30 px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-[0.15em] aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
            >
              {t(`faces.${f}`)}
            </button>
          ))}
        </fieldset>
        <div className="mt-2 font-mono text-[0.7rem] break-all">
          {editingSlug ? (
            <span className="flex flex-col gap-1">
              <span className="flex items-baseline">
                <span className="text-muted-foreground">
                  blklight.dev/{book.author.username}/books/
                </span>
                <input
                  aria-label={t("slugLabel")}
                  aria-invalid={slugInvalid}
                  value={slugDraft}
                  maxLength={100}
                  onChange={(e) => setSlugDraft(e.target.value)}
                  onBlur={commitSlug}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") commitSlug();
                    if (e.key === "Escape") {
                      setSlugDraft(slug);
                      setEditingSlug(false);
                    }
                  }}
                  className="min-w-0 flex-1 border-b border-current bg-transparent outline-none"
                />
              </span>
              {slugInvalid && (
                <span role="alert" className="text-destructive">
                  {t("slugInvalid")}
                </span>
              )}
            </span>
          ) : (
            <span>
              <span className="text-muted-foreground">
                blklight.dev/{book.author.username}/books/
              </span>
              {slug}{" "}
              <button
                type="button"
                className={inline}
                onClick={() => setEditingSlug(true)}
              >
                {t("editSlug")}
              </button>
              {slugTaken && (
                <span role="alert" className="mt-1 block text-destructive">
                  {t("slugTaken")}
                </span>
              )}
            </span>
          )}
        </div>
      </div>

      {blockers.length > 0 && (
        <div className="mt-5 border-t border-foreground/15 pt-3 text-sm">
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-muted-foreground">
            {t("missing")}
          </p>
          <ul className="mt-1 list-inside list-disc">
            {blockers.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      )}
      <button
        type="button"
        onClick={onDelete}
        className="mt-auto self-start pt-5 font-mono text-[0.65rem] uppercase tracking-[0.2em] text-muted-foreground underline underline-offset-4 hover:text-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
      >
        {t("delete")}
      </button>
    </section>
  );
}
