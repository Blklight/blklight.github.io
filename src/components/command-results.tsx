"use client";

import { Command } from "cmdk";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Group, Row } from "@/components/command-menu-parts";
import { CommandNotebook } from "@/components/command-notebook";
import { typeKey, typeTheme } from "@/components/feed/cards/card-theme";
import type { CommandSearch } from "@/components/use-command-search";
import { cn } from "@/lib/utils";

export function CommandResults({
  search,
  className,
}: {
  search: CommandSearch;
  className?: string;
}) {
  const t = useTranslations("commandBar");
  const tk = useTranslations("kinds");
  const tLang = useTranslations("language");
  const { query, q, docs, pages } = search;
  const { go, navigate, explore, appearance, languages } = search.entries;
  return (
    <Command.List
      className={cn("overflow-y-auto overscroll-contain py-1", className)}
    >
      {!docs.data?.items.length && !pages.length && (
        <Command.Empty className="px-5 py-10 text-center text-sm text-muted-foreground">
          {t("empty", { query })}
        </Command.Empty>
      )}

      <Group heading={t("goTo")}>
        {navigate.map((entry) => (
          <Row key={entry.id} entry={entry} />
        ))}
      </Group>

      {q.length >= 2 && (docs.isFetching || !!docs.data?.items.length) && (
        <Group heading={t("docs")} forceMount>
          {docs.isFetching && !docs.data && (
            <Command.Loading>
              <p className="px-3 py-2 text-sm text-muted-foreground">
                {t("searching")}
              </p>
            </Command.Loading>
          )}
          {docs.data?.items.map((doc) => (
            <Command.Item
              key={doc.id}
              value={`doc-${doc.id}`}
              forceMount
              onSelect={go(`/${doc.author.username}/${doc.slug}`)}
              className="group/item flex items-center gap-3 px-3 py-2 rounded-xs cursor-pointer outline-none data-[selected=true]:bg-foreground/[0.06]"
            >
              <span
                className={cn(
                  "h-8 w-1.5 shrink-0 rounded-[1px]",
                  typeTheme(doc.typeName).solid,
                )}
                aria-hidden
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {doc.title}
                </span>
                <span className="block truncate text-xs text-muted-foreground">
                  {tk(`${typeKey(doc.typeName)}.label`)} ·{" "}
                  {doc.author.displayName || doc.author.username}
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 opacity-0 group-data-[selected=true]/item:opacity-100" />
            </Command.Item>
          ))}
        </Group>
      )}

      <CommandNotebook hits={pages} onOpen={(id) => go(`/notebook/${id}`)()} />

      <Group heading={t("explore")}>
        {explore.map((entry) => (
          <Row key={entry.id} entry={entry} />
        ))}
      </Group>
      <Group heading={t("appearance")}>
        {appearance.map((entry) => (
          <Row key={entry.id} entry={entry} />
        ))}
      </Group>
      <Group heading={tLang("label")}>
        {languages.map((entry) => (
          <Row key={entry.id} entry={entry} />
        ))}
      </Group>
    </Command.List>
  );
}
