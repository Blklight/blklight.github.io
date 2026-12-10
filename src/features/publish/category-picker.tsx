"use client";

import { Check, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useCategoryAreas } from "@/features/documents/queries";
import { useCategoryName } from "@/features/documents/use-category-name";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/api.types";

const POPULAR = 6;

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Search, the most used first, then every area with its subcategories. */
export function CategoryPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (id: string) => void;
}) {
  const t = useTranslations("publish");
  const tc = useTranslations("common");
  const name = useCategoryName();
  const { data: areas, isPending } = useCategoryAreas();
  const [query, setQuery] = useState("");

  if (isPending)
    return <p className="text-xs text-foreground/40">{tc("loading")}</p>;

  const all = (areas ?? []).flatMap((area) => [area, ...(area.children ?? [])]);
  const popular = all
    .filter((c) => (c.documentCount ?? 0) > 0)
    .sort((a, b) => (b.documentCount ?? 0) - (a.documentCount ?? 0))
    .slice(0, POPULAR);
  const needle = fold(query.trim());
  const groups = (areas ?? [])
    .map((area) => ({
      area,
      items: [area, ...(area.children ?? [])].filter((c) =>
        fold(name(c)).includes(needle),
      ),
    }))
    .filter((group) => group.items.length > 0);

  const chip = (category: Category, label = name(category)) => {
    const selected = value === category.id;
    return (
      <button
        key={category.id}
        type="button"
        data-testid={`publish-category-${category.slug}`}
        aria-pressed={selected}
        onClick={() => onChange(category.id)}
        className={cn(
          "inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-sm transition-colors cursor-pointer",
          selected
            ? "border-foreground bg-foreground text-background"
            : "border-foreground/20 hover:border-foreground/60",
        )}
      >
        {selected && <Check aria-hidden className="size-3.5" />}
        {label}
      </button>
    );
  };

  const current = all.find((c) => c.id === value);

  return (
    <div className="flex flex-col gap-5">
      {current && (
        <p className="text-sm">
          <span className="text-foreground/50">{t("categorySelected")}: </span>
          <strong>{name(current)}</strong>
        </p>
      )}
      <label className="flex items-center gap-2 border border-foreground/20 px-3 py-2 focus-within:border-foreground">
        <Search aria-hidden className="size-4 text-foreground/50" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("categorySearch")}
          aria-label={t("categorySearch")}
          className="flex-1 bg-transparent text-sm outline-none"
        />
      </label>

      {!needle && popular.length > 0 && (
        <div>
          <h4 className="mb-2 text-[10px] font-mono uppercase tracking-wider text-foreground/50">
            {t("categoryPopular")}
          </h4>
          <div className="flex flex-wrap gap-2">
            {popular.map((c) => chip(c))}
          </div>
        </div>
      )}

      {groups.length === 0 ? (
        <p className="text-sm text-foreground/50">{t("categoryNone")}</p>
      ) : (
        <div className="flex flex-col gap-4">
          {groups.map(({ area, items }) => (
            <div key={area.id}>
              <h4 className="mb-2 text-[10px] font-mono uppercase tracking-wider text-foreground/50">
                {name(area)}
              </h4>
              <div className="flex flex-wrap gap-2">
                {items.map((c) =>
                  c.id === area.id ? chip(c, t("categoryWholeArea")) : chip(c),
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
