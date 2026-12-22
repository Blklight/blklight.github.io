import { Heart } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { LevelRange } from "@/components/tutorial/exercise-level";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Corner } from "@/components/ui/chamfer-utils";
import { cn } from "@/lib/utils";
import type { DocumentCard } from "@/types/api.types";
import { typeKey, typeTheme } from "./card-theme";

export const docHref = (doc: DocumentCard) =>
  `/${doc.author.username}/${doc.slug}`;

const FONT: Record<string, string> = {
  sans: "font-sans",
  serif: "font-serif",
  geometric: "font-geometric",
  mono: "font-mono",
};

/** The author's typeface: cards use it for the title and the abstract only. */
export const cardFont = (doc: DocumentCard) =>
  FONT[doc.style?.typography ?? "sans"] ?? "font-sans";

/** Card date in the reader's locale ("12 de nov." / "Nov 12"). */
export function useFormatDate() {
  const format = useFormatter();
  return (value: string) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value
      : format.dateTime(date, {
          day: "2-digit",
          month: "short",
          timeZone: "UTC",
        });
  };
}

/**
 * Type label at a top corner, always in its type ink (a dark inset ring keeps it
 * apart from a same-colored body); moves right when the top-left corner is cut.
 * Flush with the edge on square cards; `inset` keeps it clear of a radius or
 * chamfer, on the same 16px margin as the card's content so they line up.
 */
export function TypeTab({
  type,
  corners = [],
  inset = false,
  className,
}: {
  type: string;
  corners?: Corner[];
  inset?: boolean;
  className?: string;
}) {
  const tk = useTranslations("kinds");
  const theme = typeTheme(type);
  const right = corners.includes("tl");
  return (
    <span
      className={cn(
        "absolute z-20 inline-flex items-center px-2.5 py-1 font-mono text-xs uppercase tracking-wider",
        theme.solid,
        // Inset: a chip with an ink ring. Flush: it hangs from the corner, so only
        // the two inner sides get an ink rule and only the inner corner rounds.
        inset
          ? cn(
              "top-4 rounded-xs ring-1 ring-inset ring-dark",
              right ? "right-4" : "left-4",
            )
          : cn(
              "top-0 border-b border-dark",
              right
                ? "right-0 rounded-bl-[0.375rem] border-l"
                : "left-0 rounded-br-[0.375rem] border-r",
            ),
        className,
      )}
    >
      {tk(`${typeKey(type)}.label`)}
    </span>
  );
}

/** Title link stretched over the card: the whole card is clickable, no nested links. */
export function CardTitle({
  doc,
  className,
  children,
  as: Heading = "h3",
}: {
  doc: DocumentCard;
  className?: string;
  children?: ReactNode;
  as?: "h2" | "h3";
}) {
  return (
    <Heading className={cn("font-bold tracking-tight text-balance", className)}>
      <Link
        href={docHref(doc)}
        data-card-link
        className="outline-none after:absolute after:inset-0 after:z-10 hover:underline underline-offset-4 decoration-2"
      >
        {children ?? doc.title}
      </Link>
    </Heading>
  );
}

/** Link to the author's profile, above the card's stretched title link. */
export function AuthorLink({
  doc,
  className,
  children,
}: {
  doc: DocumentCard;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={`/${doc.author.username}`}
      className={cn(
        "relative z-20 rounded-xs hover:underline underline-offset-4 outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current",
        className,
      )}
    >
      {children}
    </Link>
  );
}

/** A tutorial's level, from its exercises, and whether it is worth a grade; other documents have neither. */
export function CardLevel({
  doc,
  className,
}: {
  doc: DocumentCard;
  className?: string;
}) {
  const t = useTranslations("assessment");
  const levels = doc.exerciseLevels ?? [];
  if (!doc.isAssessment && levels.length === 0) return null;
  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-wider",
        className,
      )}
    >
      {doc.isAssessment && (
        <span className="border border-current px-1.5 font-bold">
          {t("title")}
        </span>
      )}
      <LevelRange levels={levels} />
    </span>
  );
}

export function CardMeta({
  doc,
  className,
  muted,
}: {
  doc: DocumentCard;
  className?: string;
  muted?: string;
}) {
  const t = useTranslations("feedCard");
  const formatDate = useFormatDate();
  const name = doc.author.displayName || doc.author.username;
  return (
    <div className={cn("text-xs", className)}>
      <CardLevel doc={doc} className="mb-2 flex" />
      <div className="flex items-center gap-2">
        <AuthorLink doc={doc} className="flex items-center gap-2 min-w-0">
          <Avatar aria-hidden className="size-6 rounded-xs after:rounded-xs">
            <AvatarImage src={doc.author.avatarUrl ?? undefined} alt="" />
            <AvatarFallback className="rounded-xs bg-foreground text-background ring-1 ring-inset ring-current font-sans text-xs font-bold">
              {name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="truncate font-medium">{name}</span>
        </AuthorLink>
        <span aria-hidden className={muted}>
          ·
        </span>
        <time dateTime={doc.publishedAt} className={cn("shrink-0", muted)}>
          {formatDate(doc.publishedAt)}
        </time>
        <span className={cn("ml-auto flex shrink-0 items-center gap-1", muted)}>
          <Heart className="size-3.5" aria-hidden />
          {doc.likesCount}
          <span className="sr-only">{t("likes")}</span>
        </span>
      </div>
    </div>
  );
}

export function CardTags({
  doc,
  className,
}: {
  doc: DocumentCard;
  className?: string;
}) {
  if (doc.tags.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap gap-x-3 gap-y-1 text-xs", className)}>
      {doc.tags.slice(0, 3).map((tag) => (
        <li key={tag.id}>#{tag.name}</li>
      ))}
    </ul>
  );
}

/** Every card title is 24px, whatever the model or cell (as in allnew). Never clamped. */
export const CARD_TITLE = "text-2xl";
