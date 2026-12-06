"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCategories } from "@/features/documents/queries";
import type { SaveState } from "@/features/dossier/editor/trail-fields";
import { Panel } from "@/features/invoices/components/ui";
import { type BookFull, updateBook } from "../api";
import { ownBookKey } from "./use-book-actions";

/** Title, category, tags and description, saved 800 ms after the last change. */
export function BookFields({
  book,
  onSaveState,
}: {
  book: BookFull;
  onSaveState: (state: SaveState) => void;
}) {
  const t = useTranslations("bookEditor");
  const queryClient = useQueryClient();
  const categories = useCategories();
  const [values, setValues] = useState({
    title: book.title,
    description: book.description ?? "",
    categoryId: book.category?.id ?? "",
    tags: book.tags.map((tag) => tag.name).join(", "),
  });
  const saved = useRef(JSON.stringify(values));

  useEffect(() => {
    const json = JSON.stringify(values);
    if (json === saved.current || !values.title.trim()) return;
    onSaveState("pending");
    const timer = setTimeout(() => {
      onSaveState("saving");
      updateBook(book.id, {
        title: values.title.trim(),
        description: values.description.trim() || null,
        categoryId: values.categoryId || null,
        tags: values.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
          .slice(0, 5),
      })
        .then(() => {
          saved.current = json;
          onSaveState("saved");
          return queryClient.invalidateQueries({
            queryKey: ownBookKey(book.id),
          });
        })
        .catch(() => onSaveState("error"));
    }, 800);
    return () => clearTimeout(timer);
  }, [values, book.id, onSaveState, queryClient]);

  const set = (key: keyof typeof values) => (value: string) =>
    setValues((v) => ({ ...v, [key]: value }));

  return (
    <Panel index="01" title={t("details")}>
      <FieldGroup className="grid gap-3">
        <Field>
          <FieldLabel htmlFor="book-title">{t("title")}</FieldLabel>
          <Input
            id="book-title"
            value={values.title}
            maxLength={200}
            aria-invalid={!values.title.trim()}
            onChange={(e) => set("title")(e.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>{t("category")}</FieldLabel>
          <Select
            items={Object.fromEntries(
              (categories.data ?? []).map((c) => [c.id, c.name]),
            )}
            value={values.categoryId || null}
            onValueChange={(v) => set("categoryId")((v as string) ?? "")}
          >
            <SelectTrigger aria-label={t("category")} className="w-full">
              <SelectValue placeholder={t("categoryPlaceholder")} />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {(categories.data ?? []).map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="book-tags">{t("tags")}</FieldLabel>
          <Input
            id="book-tags"
            placeholder={t("tagsPlaceholder")}
            value={values.tags}
            onChange={(e) => set("tags")(e.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="book-description">{t("description")}</FieldLabel>
          <Textarea
            id="book-description"
            rows={3}
            maxLength={500}
            value={values.description}
            onChange={(e) => set("description")(e.target.value)}
          />
        </Field>
      </FieldGroup>
    </Panel>
  );
}
