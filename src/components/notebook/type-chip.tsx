"use client";

import { useTranslations } from "next-intl";
import { TYPE_THEME, typeKey } from "@/components/feed/cards/card-theme";
import { cn } from "@/lib/utils";

/** A document's type in its own ink: icon and name. */
export function TypeChip({ typeName }: { typeName: string }) {
  const t = useTranslations("kinds");
  const kind = typeKey(typeName);
  const ink = TYPE_THEME[kind];
  const Icon = ink.icon;
  return (
    <span
      className={cn(
        ink.solid,
        "inline-flex shrink-0 items-center gap-1 rounded-xs px-1.5 py-0.5 font-mono text-xs uppercase tracking-widest",
      )}
    >
      <Icon aria-hidden className="size-3" />
      {t(`${kind}.label`)}
    </span>
  );
}
