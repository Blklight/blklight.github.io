import { Heart } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { createContext, type ReactNode, useContext } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Corner } from "@/components/ui/chamfer-utils";
import { useFitLines } from "@/hooks/use-fit-lines";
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
 * True while the feed is filtered to one type: only then does the type ink
 * paint the tabs, because every card on screen shares it and color can't mislead.
 */
export const TypeInkContext = createContext(false);

const NEUTRAL_TAB = {
  ink: "bg-dark text-light",
  paper: "bg-light text-dark",
  auto: "bg-foreground text-background",
} as const;

/**
 * Type label at a top corner; moves right when the top-left corner is cut.
 * Flush with the edge on square cards; `inset` keeps it clear of a radius or
 * chamfer, on the same 24px margin as the card's content so they line up.
 */
export function TypeTab({
  type,
  corners = [],
  tone = "ink",
  inset = false,
  className,
}: {
  type: string;
  corners?: Corner[];
  /** Neutral tab colors, picked to stand out from the card body. */
  tone?: keyof typeof NEUTRAL_TAB;
  inset?: boolean;
  className?: string;
}) {
  const tk = useTranslations("kinds");
  const lit = useContext(TypeInkContext);
  const theme = typeTheme(type);
  const right = corners.includes("tl");
  return (
    <span
      className={cn(
        "absolute z-20 inline-flex items-center px-2.5 py-1 font-mono text-xs uppercase tracking-wider",
        inset
          ? cn("top-6 rounded-xs", right ? "right-6" : "left-6")
          : cn("top-0 rounded-xs", right ? "right-0" : "left-0"),
        lit
          ? cn(theme.solid, "ring-1 ring-inset ring-dark")
          : NEUTRAL_TAB[tone],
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
  fit = false,
}: {
  doc: DocumentCard;
  className?: string;
  children?: ReactNode;
  as?: "h2" | "h3";
  /** Shrink to the whole lines that fit the card (needs a line-clamp class). */
  fit?: boolean;
}) {
  const ref = useFitLines<HTMLHeadingElement>();
  return (
    <Heading
      ref={fit ? ref : undefined}
      className={cn(
        "font-bold tracking-tight text-balance",
        fit && "min-h-0 shrink",
        className,
      )}
    >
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
    <div className={cn("flex items-center gap-2 text-xs", className)}>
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

/** Abstract that keeps to the whole lines left in a fixed-height card. */
export function FitText({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useFitLines<HTMLParagraphElement>();
  return (
    <p ref={ref} className={cn("min-h-0 shrink", className)}>
      {children}
    </p>
  );
}
