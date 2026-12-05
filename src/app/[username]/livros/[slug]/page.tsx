"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { getBook } from "@/features/books/api";
import { BookReader } from "@/features/books/reader/book-reader";
import { useSignedIn } from "@/hooks/use-signed-in";

/** A published book, read page by page. */
export default function BookRoute() {
  return (
    <Suspense>
      <Navbar />
      <BookPage />
    </Suspense>
  );
}

function BookPage() {
  const t = useTranslations("book");
  const { username, slug } = useParams<{ username: string; slug: string }>();
  const signedIn = useSignedIn();
  const book = useQuery({
    queryKey: ["book", username, slug, signedIn],
    queryFn: () => getBook(username, slug),
    enabled: signedIn !== null,
    retry: false,
  });

  if (book.isError || (book.data && book.data.chapters.length === 0)) {
    return (
      <div className="px-4 py-10 md:px-8">
        <p>{t("notFound")}</p>
        <Link
          href={`/${username}/livros`}
          className="underline underline-offset-4"
        >
          {t("shelf")}
        </Link>
      </div>
    );
  }
  if (!book.data) {
    return (
      <output className="block px-4 py-10 font-mono text-sm text-muted-foreground md:px-8">
        {t("loading")}
      </output>
    );
  }
  return <BookReader book={book.data} signedIn={!!signedIn} />;
}
