"use client";

import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMyDocuments } from "@/features/documents/queries";
import { Panel } from "@/features/invoices/components/ui";
import {
  addChapter,
  type BookFull,
  type BookSection,
  removeChapter,
  sectionTitle,
  updateChapter,
} from "../api";

type Run = (edit: () => Promise<unknown>) => Promise<void>;

/** The reading order: numbered chapters, moved with arrows, each with an optional opening and closing note. */
export function BookChapters({ book, run }: { book: BookFull; run: Run }) {
  const t = useTranslations("bookEditor");
  const chapters = [...book.chapters].sort((a, b) => a.position - b.position);

  return (
    <Panel index="02" title={t("chapters")} hint={t("chaptersHint")}>
      {chapters.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("noChapters")}</p>
      ) : (
        <ol className="divide-y divide-foreground/10">
          {chapters.map((chapter, i) => (
            <ChapterRow
              key={chapter.id}
              book={book}
              chapter={chapter}
              n={i + 1}
              last={i === chapters.length - 1}
              run={run}
            />
          ))}
        </ol>
      )}
    </Panel>
  );
}

function ChapterRow({
  book,
  chapter,
  n,
  last,
  run,
}: {
  book: BookFull;
  chapter: BookSection;
  n: number;
  last: boolean;
  run: Run;
}) {
  const t = useTranslations("bookEditor");
  const title = sectionTitle(chapter);
  const move = (position: number) =>
    run(() => updateChapter(book.id, chapter.id, { position }));
  const saveNote = (key: "introText" | "outroText", value: string) => {
    const next = value.trim() || null;
    if (next !== chapter[key])
      run(() => updateChapter(book.id, chapter.id, { [key]: next }));
  };

  return (
    <li className="py-3">
      <div className="flex items-center gap-3">
        <span className="w-8 shrink-0 font-mono text-sm tabular-nums text-muted-foreground">
          {String(n).padStart(2, "0")}
        </span>
        <span className="min-w-0 flex-1 truncate font-medium">{title}</span>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t("up", { title })}
          disabled={n === 1}
          onClick={() => move(n - 1)}
        >
          <ArrowUp />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t("down", { title })}
          disabled={last}
          onClick={() => move(n + 1)}
        >
          <ArrowDown />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t("remove", { title })}
          onClick={() => run(() => removeChapter(book.id, chapter.id))}
        >
          <X />
        </Button>
      </div>
      <details className="mt-2 pl-11">
        <summary className="cursor-pointer text-sm text-muted-foreground">
          {t("notes")}
        </summary>
        <div className="mt-2 grid gap-2">
          <Textarea
            aria-label={t("intro", { title })}
            placeholder={t("introPlaceholder")}
            rows={2}
            maxLength={1000}
            defaultValue={chapter.introText ?? ""}
            onBlur={(e) => saveNote("introText", e.target.value)}
          />
          <Textarea
            aria-label={t("outro", { title })}
            placeholder={t("outroPlaceholder")}
            rows={2}
            maxLength={1000}
            defaultValue={chapter.outroText ?? ""}
            onBlur={(e) => saveNote("outroText", e.target.value)}
          />
        </div>
      </details>
    </li>
  );
}

/** The author's published documents not yet in the book, appended as the next chapter. */
export function BookDocumentPicker({
  book,
  run,
}: {
  book: BookFull;
  run: Run;
}) {
  const t = useTranslations("bookEditor");
  // shortcut: the API lists at most 50 of the author's documents; add search/paging when authors have more.
  const docs = useMyDocuments({ limit: 50 });
  const [query, setQuery] = useState("");
  const inBook = new Set(book.chapters.map((c) => c.document?.id));
  const q = query.trim().toLowerCase();
  const available = (docs.data ?? []).filter(
    (d) =>
      d.status === "published" &&
      !inBook.has(d.id) &&
      (!q || d.title.toLowerCase().includes(q)),
  );

  return (
    <Panel index="03" title={t("documents")} hint={t("documentsHint")}>
      <div className="flex flex-col gap-3">
        <Input
          type="search"
          aria-label={t("search")}
          placeholder={t("search")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-9"
        />
        {docs.isPending ? (
          <p className="text-sm text-muted-foreground">
            {t("loadingDocuments")}
          </p>
        ) : available.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {q ? t("noMatch") : t("noDocuments")}
          </p>
        ) : (
          <ul className="divide-y divide-foreground/10">
            {available.map((doc) => (
              <li key={doc.id} className="flex items-center gap-3 py-2">
                <p className="min-w-0 flex-1 truncate">{doc.title}</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={t("addDocument", { title: doc.title })}
                  onClick={() =>
                    run(() => addChapter(book.id, { documentId: doc.id }))
                  }
                >
                  <Plus />
                  {t("add")}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Panel>
  );
}
