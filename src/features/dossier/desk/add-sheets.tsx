"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { typeKey } from "@/components/feed/cards/card-theme";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  type DeskActions,
  type DeskDocument,
  DRAFT_TYPES,
  type NewDraft,
} from "./types";

const HEADING = "font-mono text-xs font-bold uppercase tracking-[0.15em]";

/**
 * Sheets for a tab: plan one to write later, or pick from what the author
 * already has. It stays open after a new one, to plan several in a row.
 */
export function AddSheets({
  target,
  tabTitle,
  documents,
  loading,
  query,
  onQuery,
  actions,
  onClose,
}: {
  /** The tab's id, null for no tab; undefined keeps the dialog closed. */
  target: string | null | undefined;
  tabTitle: string;
  /** The author's documents that match `query` and are not in the trail. */
  documents: DeskDocument[];
  loading?: boolean;
  query: string;
  onQuery: (query: string) => void;
  actions: DeskActions;
  onClose: () => void;
}) {
  const t = useTranslations("trailDesk");
  const tk = useTranslations("kinds");
  const titleRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<NewDraft["type"]>("article");
  const [created, setCreated] = useState("");
  const [picked, setPicked] = useState<DeskDocument[]>([]);
  const to = target ?? null;

  const close = () => {
    setTitle("");
    setCreated("");
    setPicked([]);
    onQuery("");
    onClose();
  };

  return (
    <Dialog
      open={target !== undefined}
      onOpenChange={(open) => !open && close()}
    >
      <DialogContent
        initialFocus={titleRef}
        className="max-h-[90dvh] overflow-y-auto sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle>{t("addTitle")}</DialogTitle>
          <DialogDescription>
            {t("addLead", { tab: tabTitle })}
          </DialogDescription>
        </DialogHeader>

        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const name = title.trim();
            if (!name) return;
            actions.addDraft(to, { title: name, type });
            setCreated(name);
            setTitle("");
            titleRef.current?.focus();
          }}
        >
          <h3 className={HEADING}>{t("writeNew")}</h3>
          <Input
            ref={titleRef}
            aria-label={t("draftTitle")}
            placeholder={t("draftTitle")}
            value={title}
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
            className="h-10"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="radiogroup"
              aria-label={t("draftType")}
              className="flex flex-wrap gap-x-4 gap-y-2 text-sm"
            >
              {DRAFT_TYPES.map((kind) => (
                <label key={kind} className="flex items-center gap-1.5">
                  <input
                    type="radio"
                    name="draft-type"
                    checked={type === kind}
                    onChange={() => setType(kind)}
                    className="accent-foreground"
                  />
                  {tk(`${kind}.label`)}
                </label>
              ))}
            </div>
            <Button type="submit" disabled={!title.trim()}>
              {t("createSheet")}
            </Button>
          </div>
          <output className="text-xs text-muted-foreground">
            {created ? t("sheetCreated", { title: created }) : t("draftHint")}
          </output>
        </form>

        <form
          className="flex flex-col gap-3 border-t border-border pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (picked.length === 0) return;
            actions.addExisting(to, picked);
            close();
          }}
        >
          <h3 className={HEADING}>{t("useExisting")}</h3>
          <Input
            type="search"
            aria-label={t("search")}
            placeholder={t("search")}
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            className="h-10"
          />
          {loading ? (
            <p className="text-sm text-muted-foreground">{t("loading")}</p>
          ) : documents.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t(query.trim() ? "noMatch" : "noDocuments")}
            </p>
          ) : (
            <ul className="max-h-60 divide-y divide-foreground/10 overflow-y-auto">
              {documents.map((doc) => (
                <li key={doc.id}>
                  <label
                    htmlFor={`add-${doc.id}`}
                    className="flex cursor-pointer items-center gap-3 py-2.5 pr-2"
                  >
                    <Checkbox
                      id={`add-${doc.id}`}
                      checked={picked.some((d) => d.id === doc.id)}
                      onCheckedChange={(on) =>
                        setPicked((now) =>
                          on
                            ? [...now, doc]
                            : now.filter((d) => d.id !== doc.id),
                        )
                      }
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{doc.title}</span>
                      <span className="font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                        {tk(`${typeKey(doc.typeName)}.label`)}
                        {doc.status !== "published" && ` · ${t("draft")}`}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}
          <Button
            type="submit"
            className="self-end"
            disabled={picked.length === 0}
          >
            {t("addPicked", { count: picked.length })}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
