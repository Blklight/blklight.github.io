import { type Messages, useTranslations } from "next-intl";
import { useCallback } from "react";

/** A category's name in the reader's language; the API name when there is no translation. */
type CategoryKey = keyof Messages["categories"];

export function useCategoryName() {
  const t = useTranslations("categories");
  return useCallback(
    (category: { slug: string; name: string }) =>
      t.has(category.slug as CategoryKey)
        ? t(category.slug as CategoryKey)
        : category.name,
    [t],
  );
}
