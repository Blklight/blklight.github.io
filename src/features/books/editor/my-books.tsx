"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { BookOpen, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { createBook, listMyBooks } from "../api";

/** /escrever: start a book, or reopen one. A new book is created as a draft on click. */
export function MyBooks() {
  const t = useTranslations("bookEditor");
  const router = useRouter();
  const books = useQuery({ queryKey: ["my-books"], queryFn: listMyBooks });
  const create = useMutation({
    mutationFn: () => createBook({ title: t("untitled") }),
    onSuccess: (book) => router.push(`/editar/livro/${book.id}`),
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-muted-foreground">{t("lead")}</p>
        <Button
          type="button"
          variant="outline"
          disabled={create.isPending || books.isPending}
          onClick={() => create.mutate()}
        >
          <Plus />
          {t("new")}
        </Button>
      </div>
      {create.isError && (
        <p role="alert" className="text-sm text-destructive">
          {t("createError")}
        </p>
      )}
      {books.data && books.data.length > 0 && (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {books.data.map((book) => (
            <li key={book.id}>
              <Link
                href={`/editar/livro/${book.id}`}
                className="flex items-center gap-3 rounded-xs border border-border bg-card px-4 py-3 background-texture hover:border-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground"
              >
                <BookOpen aria-hidden className="size-5 shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {book.title}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    {t(book.status === "published" ? "published" : "draft")} ·{" "}
                    {t("chapterCount", { count: book.chapterCount })}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
