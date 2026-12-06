"use client";

import { useFormatter, useTranslations } from "next-intl";
import type { BookFull } from "./api";

/** "Publicado em …", and "atualizado em …" once the book changed on a later day. */
export function BookDates({
  book,
  className,
}: {
  book: Pick<BookFull, "publishedAt" | "updatedAt">;
  className?: string;
}) {
  const t = useTranslations("book");
  const format = useFormatter();
  if (!book.publishedAt) return null;
  const date = (iso: string) =>
    format.dateTime(new Date(iso), { dateStyle: "long" });
  const published = date(book.publishedAt);
  const updated = date(book.updatedAt);
  return (
    <p className={className}>
      {t("publishedOn", { date: published })}
      {updated !== published && <> · {t("updatedOn", { date: updated })}</>}
    </p>
  );
}
