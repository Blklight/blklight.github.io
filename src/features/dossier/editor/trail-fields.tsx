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
import { useCategoryName } from "@/features/documents/use-category-name";
import { Panel } from "@/features/invoices/components/ui";
import { type TrailFull, updateTrail } from "../api";
import { ownTrailKey } from "./use-trail-actions";

export type SaveState = "saved" | "pending" | "saving" | "error";

/** Title, code, category and description, saved 800 ms after the last change. */
export function TrailFields({
  trail,
  onSaveState,
}: {
  trail: TrailFull;
  onSaveState: (state: SaveState) => void;
}) {
  const categoryName = useCategoryName();
  const t = useTranslations("trailEditor");
  const queryClient = useQueryClient();
  const categories = useCategories();
  const [values, setValues] = useState({
    title: trail.title,
    code: trail.code ?? "",
    description: trail.description ?? "",
    categoryId: trail.category?.id ?? "",
  });
  const saved = useRef(JSON.stringify(values));

  useEffect(() => {
    const json = JSON.stringify(values);
    if (json === saved.current || !values.title.trim()) return;
    onSaveState("pending");
    const timer = setTimeout(() => {
      onSaveState("saving");
      updateTrail(trail.id, {
        title: values.title.trim(),
        code: values.code.trim() || null,
        description: values.description.trim() || null,
        categoryId: values.categoryId || null,
      })
        .then(() => {
          saved.current = json;
          onSaveState("saved");
          return queryClient.invalidateQueries({
            queryKey: ownTrailKey(trail.id),
          });
        })
        .catch(() => onSaveState("error"));
    }, 800);
    return () => clearTimeout(timer);
  }, [values, trail.id, onSaveState, queryClient]);

  const set = (key: keyof typeof values) => (value: string) =>
    setValues((v) => ({ ...v, [key]: value }));

  return (
    <Panel index="01" title={t("fields")}>
      <FieldGroup className="grid gap-3 sm:grid-cols-[1fr_10rem] xl:grid-cols-1">
        <Field>
          <FieldLabel htmlFor="trail-title">{t("title")}</FieldLabel>
          <Input
            id="trail-title"
            value={values.title}
            aria-invalid={!values.title.trim()}
            onChange={(e) => set("title")(e.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="trail-code">{t("code")}</FieldLabel>
          <Input
            id="trail-code"
            value={values.code}
            maxLength={20}
            className="font-mono uppercase"
            onChange={(e) =>
              set("code")(
                e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""),
              )
            }
          />
        </Field>
        <Field className="sm:col-span-2 xl:col-span-1">
          <FieldLabel>{t("category")}</FieldLabel>
          <Select
            items={Object.fromEntries(
              (categories.data ?? []).map((c) => [c.id, categoryName(c)]),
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
                  {categoryName(c)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field className="sm:col-span-2 xl:col-span-1">
          <FieldLabel htmlFor="trail-description">
            {t("description")}
          </FieldLabel>
          <Textarea
            id="trail-description"
            rows={2}
            maxLength={500}
            value={values.description}
            onChange={(e) => set("description")(e.target.value)}
          />
        </Field>
      </FieldGroup>
    </Panel>
  );
}
