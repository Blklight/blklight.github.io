"use client";

import { useFormatter, useTranslations } from "next-intl";
import { FooterBlklight } from "@/components/document/footer-presets";
import { HeaderBlklight } from "@/components/document/header-presets";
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
    <PaperSurface
      paperColors={null}
      paperTexture={{ type: "dots", opacity: 0.15 }}
      textureStyle={DOTS}
      grains={["background-texture", "texture-item"]}
      className="bg-background shadow-xl"
      contentClassName="p-4 sm:p-8"
    >
      <section aria-label={t("passport")}>
        <HeaderBlklight lines={["Blklight", t("passport")]} className="mb-6" />
        <div className="flex items-start gap-4 border-b border-foreground pb-6 sm:gap-6">
          <Avatar className="size-20 rounded-none after:rounded-none after:border-foreground sm:size-32">
            <AvatarImage
              src={avatarUrl ?? undefined}
              alt=""
              className="rounded-none"
            />
            <AvatarFallback className="rounded-none bg-foreground text-3xl font-bold text-background">
              {name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <dl className="grid min-w-0 flex-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            {fields.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="font-mono text-xs uppercase">{label}</dt>
                <dd className="break-words font-bold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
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
