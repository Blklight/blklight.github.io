"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Accordion } from "@/components/ui/accordion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { GradedTutorial } from "@/features/assessment/types";
import { GradedItem } from "./graded-item";

/** Everything someone was graded on, on one sheet with who they are. */
export function Passport({
  person,
  items,
  isSelf,
  onPublicChange,
}: {
  person: {
    name: string;
    username: string;
    avatarUrl: string | null;
    joined: Date | null;
  };
  items: GradedTutorial[];
  isSelf: boolean;
  onPublicChange?: (documentId: string, isPublic: boolean) => void;
}) {
  const t = useTranslations("assessment");
  const format = useFormatter();
  const { name, username, avatarUrl, joined } = person;
  const fields = [
    [t("fields.name"), name],
    [t("fields.username"), `@${username}`],
    ...(joined
      ? [
          [
            t("fields.since"),
            format.dateTime(joined, { month: "long", year: "numeric" }),
          ],
        ]
      : []),
    [t("fields.count"), String(items.length)],
  ];

  return (
    <section
      aria-label={t("passport")}
      className="background-texture border-2 border-dark bg-light text-dark"
    >
      <header className="background-texture flex items-center justify-between gap-4 bg-dark px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-light">
        <h2>{t("passport")}</h2>
        <span aria-hidden>Blklight</span>
      </header>
      <div className="flex items-start gap-4 p-4 sm:gap-6 sm:p-6">
        <Avatar className="size-20 rounded-none after:rounded-none after:border-dark sm:size-32">
          <AvatarImage
            src={avatarUrl ?? undefined}
            alt=""
            className="rounded-none"
          />
          <AvatarFallback className="rounded-none bg-dark text-3xl font-bold text-light">
            {name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <dl className="grid min-w-0 flex-1 gap-x-6 gap-y-3 sm:grid-cols-2">
          {fields.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="font-mono text-xs">{label}</dt>
              <dd className="break-words font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="border-t-2 border-dark p-3 sm:p-6">
        {items.length === 0 ? (
          <p className="py-6 text-center">
            {isSelf ? t("emptySelf") : t("empty")}
          </p>
        ) : (
          <Accordion className="gap-3 sm:gap-4">
            {items.map((item) => (
              <GradedItem
                key={item.documentId}
                item={item}
                onPublicChange={
                  onPublicChange &&
                  ((isPublic) => onPublicChange(item.documentId, isPublic))
                }
              />
            ))}
          </Accordion>
        )}
      </div>
    </section>
  );
}
