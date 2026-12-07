import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getPublicBook } from "@/features/books/public-api.server";
import { BookRoute } from "./book-page";

interface BookPageProps {
  params: Promise<{ username: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: BookPageProps): Promise<Metadata> {
  const { username, slug } = await params;
  const book = await getPublicBook(username, slug);
  const t = await getTranslations("meta");
  if (!book) return { title: t("bookNotFound") };

  const author = book.author.displayName || book.author.username;
  const description = book.description ?? t("bookDescription", { author });
  return {
    title: `${book.title} · ${author}`,
    description,
    openGraph: {
      title: book.title,
      description,
      type: "book",
      authors: [author],
      ...(book.publishedAt ? { releaseDate: book.publishedAt } : {}),
      tags: book.tags.map((tag) => tag.name),
    },
    twitter: { card: "summary_large_image", title: book.title, description },
  };
}

/** A published book, read page by page. */
export default function Page() {
  return <BookRoute />;
}
