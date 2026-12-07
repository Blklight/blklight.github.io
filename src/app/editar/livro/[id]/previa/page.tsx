"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { RequireAuth } from "@/components/require-auth";
import { getOwnBook } from "@/features/books/api";
import { ownBookKey } from "@/features/books/editor/use-book-actions";
import { BookReader } from "@/features/books/reader/book-reader";

/** The author's draft or published book, as readers will turn it (no progress kept). */
export default function BookPreviewPage() {
  return (
    <RequireAuth>
      <Navbar />
      <Suspense>
        <Preview />
      </Suspense>
    </RequireAuth>
  );
}

function Preview() {
  const t = useTranslations("bookEditor");
  const { id } = useParams<{ id: string }>();
  const book = useQuery({
    queryKey: ownBookKey(id),
    queryFn: () => getOwnBook(id),
    retry: false,
  });
  if (book.isError)
    return <p className="px-4 py-10 md:px-8">{t("notFound")}</p>;
  if (!book.data)
    return (
      <output className="block px-4 py-10 font-mono text-sm text-muted-foreground md:px-8">
        {t("loading")}
      </output>
    );
  return <BookReader book={book.data} signedIn={false} preview />;
}
