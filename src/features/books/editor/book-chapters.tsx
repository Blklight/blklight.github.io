"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMyDocuments } from "@/features/documents/queries";
import { addChapter, type BookFull } from "../api";

type Run = (edit: () => Promise<unknown>) => Promise<void>;

/** The author's published documents not yet in the book; each one picked becomes the next chapter. */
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
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">{t("documentsHint")}</p>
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
    </div>
  );
}
