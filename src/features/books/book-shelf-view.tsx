"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { BookSpine } from "@/components/binding/book-cover";
import { Shelf, type ShelfItem } from "@/components/binding/shelf";
import { getBookShelf } from "@/features/books/api";
import { useCategoryName } from "@/features/documents/use-category-name";

/** A book's spine on the shelf: one width for every book, as the cover draws it. */
const SHELF_SPINE_W = 64;

/** An author's books as a shelf of spines. */
export function BookShelfView({
  username,
  embedded = false,
}: {
  username: string;
  /** Inside the profile tabs: no handle line and no page title. */
  embedded?: boolean;
}) {
  const categoryName = useCategoryName();
  const t = useTranslations("bookShelf");
  const router = useRouter();
  const shelf = useQuery({
    queryKey: ["book-shelf", username],
    queryFn: () => getBookShelf(username),
    retry: false,
  });

  if (shelf.isError) {
    return (
      <div className="px-4 py-10 md:px-8">
        <p>{t("notFound")}</p>
        <Link href="/feed" className="underline underline-offset-4">
          {t("back")}
        </Link>
      </div>
    );
  }
  if (!shelf.data) {
    return (
      <output className="block px-4 py-10 font-mono text-sm text-muted-foreground md:px-8">
        {t("loading")}
      </output>
    );
  }

  const { author, books } = shelf.data;
  const name = author.displayName || author.username;
  const items: ShelfItem[] = books.map((book) => ({
    id: book.slug,
    spineWidth: SHELF_SPINE_W,
    spineNode: (
      <BookSpine
        cover={{
          title: book.title,
          author: name,
          imageUrl: book.coverImageUrl,
        }}
        style={book.coverStyle}
      />
    ),
    spine: {
      kind: "book",
      label: t("spineLabel"),
      title: book.title,
      meta: name,
    },
    cover: {
      title: book.title,
      author: name,
      imageUrl: book.coverImageUrl,
      style: book.coverStyle,
      eyebrow: book.category ? categoryName(book.category) : undefined,
    },
    count: book.chapterCount,
    label: t("spine", { title: book.title, count: book.chapterCount }),
    details: (
      <div className="flex flex-col gap-3">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
          {[
            book.category && categoryName(book.category),
            t("chapters", { count: book.chapterCount }),
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <p className="font-serif text-xl font-semibold tracking-tight">
          {book.title}
        </p>
        {book.description && (
          <p className="text-sm text-muted-foreground">{book.description}</p>
        )}
        {book.progress && (
          <div className="flex flex-col gap-2 border-t border-foreground/20 pt-3">
            <p className="font-mono text-xs uppercase tracking-[0.2em]">
              {t("read", {
                read: book.progress.read,
                total: book.chapterCount,
              })}
            </p>
            <Link
              href={`/${author.username}/books/${book.slug}`}
              className="self-start font-mono text-xs uppercase tracking-widest underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
            >
              {t("continue")}
            </Link>
          </div>
        )}
      </div>
    ),
  }));

  return (
    // pb-40: room under the shelf for a pulled volume, so opening one never grows the page.
    <div className={embedded ? "pb-40" : "px-4 pt-10 pb-40 md:px-8"}>
      {!embedded && (
        <>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            <Link href={`/${author.username}`} className="hover:underline">
              @{author.username}
            </Link>
          </p>
          <h1 className="mt-2 font-mono text-4xl font-bold uppercase tracking-tight md:text-5xl">
            {t("title", { name })}
          </h1>
        </>
      )}
      <p
        className={
          embedded
            ? "mb-6 max-w-xl text-muted-foreground"
            : "mt-2 mb-10 max-w-xl text-muted-foreground"
        }
      >
        {items.length ? t("lead") : t("empty")}
      </p>
      {items.length > 0 && (
        <Shelf
          items={items}
          openLabel={t("open")}
          closeLabel={t("close")}
          label={t("title", { name })}
          onOpen={(slug) => router.push(`/${author.username}/books/${slug}`)}
        />
      )}
    </div>
  );
}
