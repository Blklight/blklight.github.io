"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { BookCover } from "@/components/binding/book-cover";
import { SectionTitle } from "@/components/section-title";
import { Button } from "@/components/ui/button";
import { useCurrentProfile } from "@/features/profile/queries";
import { useAuthStore } from "@/store/useAuthStore";
import { createBook, listMyBooks } from "../api";

/** /write: start a book, or reopen one. A new book is created as a draft on click. */
export function MyBooks() {
  const t = useTranslations("bookEditor");
  const tw = useTranslations("write");
  const { data: profile } = useCurrentProfile(true);
  const username = useAuthStore((s) => s.user?.username);
  const name = profile?.displayName ?? username ?? "";
  const router = useRouter();
  const books = useQuery({ queryKey: ["my-books"], queryFn: listMyBooks });
  const create = useMutation({
    mutationFn: () => createBook({ title: t("untitled") }),
    onSuccess: (book) => router.push(`/edit/book/${book.id}`),
  });

  return (
    <section aria-labelledby="my-books" className="min-w-0">
      <SectionTitle
        id="my-books"
        action={
          <Button
            type="button"
            variant="outline"
            disabled={create.isPending || books.isPending}
            onClick={() => create.mutate()}
          >
            <Plus />
            {t("new")}
          </Button>
        }
      >
        {tw("books")}
      </SectionTitle>
      <p className="mb-4 max-w-xl text-sm text-muted-foreground">{t("lead")}</p>
      {create.isError && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {t("createError")}
        </p>
      )}
      {books.data && books.data.length > 0 && (
        <ul className="flex flex-wrap gap-x-3 gap-y-6 sm:gap-x-4 [--cover:0.216] sm:[--cover:0.27]">
          {books.data.map((book) => (
            <li key={book.id} className="w-[calc(630px*var(--cover))]">
              <Link
                href={`/edit/book/${book.id}`}
                className="group block outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-foreground"
              >
                {/* The cover is drawn at the shelf's real size and scaled down. */}
                <span
                  aria-hidden
                  className="block h-[calc(808px*var(--cover))] overflow-hidden rounded-r-xs shadow-[3px_4px_0_rgb(0_0_0/0.3)] transition-transform duration-200 group-hover:-translate-y-1 motion-reduce:transition-none"
                >
                  <span className="block w-[630px] origin-top-left scale-(--cover)">
                    <BookCover
                      cover={{
                        title: book.title,
                        author: name,
                        imageUrl: book.coverImageUrl,
                        style: book.coverStyle,
                      }}
                    />
                  </span>
                </span>
                <span className="mt-3 block font-sans text-sm font-semibold leading-tight underline-offset-4 wrap-anywhere line-clamp-2 group-hover:underline">
                  {book.title}
                </span>
                <span className="mt-1 block font-mono text-[0.7rem] uppercase text-muted-foreground">
                  {t(book.status === "published" ? "published" : "draft")} ·{" "}
                  {t("chapterCount", { count: book.chapterCount })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
