"use client";

import { useFormatter, useTranslations } from "next-intl";
import { FooterBlklight } from "@/components/document/footer-presets";
import { HeaderBlklight } from "@/components/document/header-presets";
import { ContentsPanel } from "@/components/reader/contents-panel";
import { Accordion } from "@/components/ui/accordion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { CornerFrame } from "@/components/ui/corner-frame";
import type { GradedTutorial } from "@/features/assessment/types";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import { GradedItem } from "./graded-item";

const DOTS = {
  backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)",
  backgroundSize: "24px 24px",
};

/** The line of a real passport a machine would read: name in capitals, no accents, filled with "<". */
const machineLine = (name: string) =>
  `P<BLK${name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "<")}`.padEnd(72, "<");

/** Everything someone was graded on, on a document of the platform with who they are. */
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
  const month = (value: Date) =>
    format.dateTime(value, { month: "long", year: "numeric" });
  const last = items
    .map((item) => item.submittedAt)
    .sort()
    .at(-1);
  const fields = [
    [t("fields.username"), `@${username}`],
    ...(joined ? [[t("fields.since"), month(joined)]] : []),
    [t("fields.count"), String(items.length)],
    ...(last
      ? [
          [
            t("fields.last"),
            format.dateTime(new Date(last), { dateStyle: "medium" }),
          ],
        ]
      : []),
  ];

  return (
    <PaperSurface
      paperColors={null}
      paperTexture={{ type: "dots", opacity: 0.15 }}
      textureStyle={DOTS}
      grains={["background-texture", "texture-item"]}
      className="mx-auto w-full max-w-3xl bg-background shadow-xl"
      contentClassName="p-4 sm:p-8"
    >
      <section aria-label={t("passport")}>
        <HeaderBlklight
          lines={["Blklight", t("passportOf", { name }), t("subtitle")]}
          className="mb-6"
        />
        <ContentsPanel
          title={name}
          meta={t("identity")}
          footer={
            <span
              aria-hidden
              className="block w-0 min-w-full overflow-hidden text-nowrap"
            >
              {machineLine(name)}
            </span>
          }
          className="max-w-none shadow-none border border-foreground/25"
        >
          <div className="flex flex-col gap-5 min-[24rem]:flex-row min-[24rem]:items-center sm:gap-8">
            <Avatar className="size-24 rounded-[0.25rem] after:rounded-[0.25rem] sm:size-32">
              <AvatarImage
                src={avatarUrl ?? undefined}
                alt=""
                className="rounded-[0.25rem]"
              />
              <AvatarFallback className="rounded-[0.25rem] bg-foreground text-4xl font-bold text-background [text-shadow:none]">
                {name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <dl className="flex min-w-0 flex-col gap-2 min-[24rem]:flex-1 font-mono text-xs sm:text-sm">
              {fields.map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2"
                >
                  <dt className="text-muted-foreground">{label}</dt>
                  <span
                    aria-hidden
                    className="hidden flex-1 -translate-y-1 border-b-2 border-dotted border-current opacity-30 sm:block"
                  />
                  <dd className="break-words font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </ContentsPanel>
        <div className="py-6">
          {items.length === 0 ? (
            <CornerFrame withTexture className="px-4 py-10 text-center">
              {isSelf ? t("emptySelf") : t("empty")}
            </CornerFrame>
          ) : (
            // Several may stay open: closing one above would pull the page from under the reader.
            <Accordion multiple className="gap-4 sm:gap-5">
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
        <FooterBlklight lines={["Blklight"]} />
      </section>
    </PaperSurface>
  );
}
