"use client";

import { FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import { Group, Row, TILE_NOTEBOOK } from "@/components/command-menu-parts";
import type { SearchHit } from "@/features/notebook/types";

const MAX = 5;

/** The notebook pages that have the typed text, in the command bar. */
export function CommandNotebook({
  hits,
  onOpen,
}: {
  hits: SearchHit[];
  onOpen: (id: string) => void;
}) {
  const t = useTranslations("commandBar");
  if (hits.length === 0) return null;
  return (
    <Group heading={t("notebook")} forceMount>
      {hits.slice(0, MAX).map((hit) => (
        <Row
          key={hit.id}
          forceMount
          entry={{
            id: `page-${hit.id}`,
            title: hit.title,
            hint: hit.excerpt ?? undefined,
            icon: <FileText />,
            tile: TILE_NOTEBOOK,
            run: () => onOpen(hit.id),
          }}
        />
      ))}
    </Group>
  );
}
