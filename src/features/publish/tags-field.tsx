"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { usePopularTags } from "@/features/documents/queries";

const MAX_TAGS = 5;

/** Tag chips with a free-text input and the most used tags as suggestions. */
export function TagsField({
  tags,
  onChange,
  onError,
}: {
  tags: string[];
  onChange: (tags: string[]) => void;
  onError: (message: string | null) => void;
}) {
  const t = useTranslations("publish");
  const { data: popularTags } = usePopularTags(20);
  const [tagInput, setTagInput] = useState("");
  const addTag = (raw: string) => {
    const tag = raw.trim().toLowerCase().replace(/^#/, "");
    setTagInput("");
    if (!tag || tag.length > 30 || tags.includes(tag)) return;
    if (tags.length >= MAX_TAGS) {
      onError(t("tagLimit", { max: MAX_TAGS }));
      return;
    }
    onError(null);
    onChange([...tags, tag]);
  };
  const suggestions = (popularTags ?? []).filter(
    (tag) => !tags.includes(tag.name.toLowerCase()),
  );

  return (
    <>
      <div
        data-testid="publish-tags"
        className="flex flex-wrap items-center gap-2 border border-foreground/20 p-3 focus-within:border-foreground"
      >
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 border border-foreground/20 px-2 py-1 font-mono text-xs"
          >
            {tag}
            <button
              type="button"
              aria-label={t("removeTag", { tag })}
              onClick={() => onChange(tags.filter((x) => x !== tag))}
              className="cursor-pointer text-foreground/50 hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={tagInput}
          data-testid="publish-tag-input"
          aria-label={t("tags")}
          onChange={(e) => setTagInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addTag(tagInput);
            } else if (
              e.key === "Backspace" &&
              tagInput === "" &&
              tags.length > 0
            ) {
              onChange(tags.slice(0, -1));
            }
          }}
          placeholder={tags.length === 0 ? t("tagsPlaceholder") : ""}
          className="min-w-[140px] flex-1 bg-transparent text-sm outline-none"
        />
      </div>
      {suggestions.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-wider text-foreground/40">
            {t("suggestions")}
          </span>
          {suggestions.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => addTag(tag.name)}
              className="cursor-pointer border border-foreground/15 px-2 py-1 font-mono text-[11px] text-foreground/60 transition-colors hover:border-foreground/60 hover:text-foreground"
            >
              #{tag.name}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
