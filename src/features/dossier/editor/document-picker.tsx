"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { typeKey } from "@/components/feed/cards/card-theme";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMyDocuments } from "@/features/documents/queries";
import { Panel } from "@/features/invoices/components/ui";
import { addTrailDocument, type TrailFull } from "../api";
import { DRAG_DOCUMENT } from "./trail-index-editor";

/** The author's published documents not yet in the trail, added to the chosen tab. */
export function DocumentPicker({
  trail,
  run,
}: {
  trail: TrailFull;
  run: (edit: () => Promise<unknown>) => Promise<void>;
}) {
  const t = useTranslations("trailEditor");
  const tk = useTranslations("kinds");
  // shortcut: the API lists at most 50 of the author's documents; add search/paging when authors have more.
  const docs = useMyDocuments({ limit: 50, excludeType: "contract" });
  const [query, setQuery] = useState("");
  const sections = [...trail.sections].sort((a, b) => a.position - b.position);
  // null until chosen: new documents go to the first tab, "" means no tab.
  const [target, setTarget] = useState<string | null>(null);
  const inTrail = new Set(trail.items.map((c) => c.document.id));
  const q = query.trim().toLowerCase();
  const available = (docs.data ?? []).filter(
    (d) =>
      d.status === "published" &&
      !inTrail.has(d.id) &&
      (!q || d.title.toLowerCase().includes(q)),
  );
  const tabId =
    target === null
      ? (sections[0]?.id ?? "")
      : sections.some((s) => s.id === target)
        ? target
        : "";

  return (
    <Panel index="02" title={t("documents")} hint={t("documentsHint")}>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          <Input
            type="search"
            aria-label={t("search")}
            placeholder={t("search")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-9 min-w-0 flex-1"
          />
          <select
            aria-label={t("addTo")}
            value={tabId}
            onChange={(e) => setTarget(e.target.value)}
            className="h-9 rounded-xs border border-border bg-background px-2 text-sm"
          >
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {t("addToTab", { tab: s.title })}
              </option>
            ))}
            <option value="">{t("addLoose")}</option>
          </select>
        </div>
        {docs.isPending ? (
          <p className="text-sm text-muted-foreground">
            {t("loadingDocuments")}
          </p>
        ) : available.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {q ? t("noMatch") : t("noDocuments")}
          </p>
        ) : (
          <ul className="divide-y divide-foreground/10">
            {available.map((doc) => (
              <li
                key={doc.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData(DRAG_DOCUMENT, doc.id);
                  e.dataTransfer.effectAllowed = "copy";
                }}
                className="flex cursor-grab items-center gap-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate">{doc.title}</p>
                  <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    {tk(`${typeKey(doc.typeName)}.label`)}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={t("addDocument", { title: doc.title })}
                  onClick={() =>
                    run(() => addTrailDocument(trail.id, doc.id, tabId || null))
                  }
                >
                  <Plus />
                  {t("add")}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Panel>
  );
}
