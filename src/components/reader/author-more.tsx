"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, UserCheck, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Badge, type BadgeModel } from "@/components/badge";
import type { PaperColors } from "@/components/document/types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { followProfile, unfollowProfile } from "@/features/profile/api";
import {
  profileKeys,
  useAuthorDocuments,
  useProfile,
} from "@/features/profile/queries";
import { useSignedIn } from "@/hooks/use-signed-in";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { DocumentAuthor } from "@/types/api.types";

const button =
  "inline-flex h-9 items-center gap-2 border border-foreground px-3 font-mono text-xs uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground cursor-pointer disabled:cursor-default disabled:opacity-60";

export function FollowButton({ username }: { username: string }) {
  const t = useTranslations("reader");
  const tp = useTranslations("profile");
  const router = useRouter();
  const signedIn = useSignedIn();
  const me = useAuthStore((s) => s.user?.username);
  const queryClient = useQueryClient();
  const { data: profile } = useProfile(username);
  const status = profile?.followStatus;
  const active = status === "accepted" || status === "pending";
  const follow = useMutation({
    mutationFn: () =>
      active ? unfollowProfile(username) : followProfile(username),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: profileKeys.public(username) }),
  });

  if (me === username) return null;

  return (
    <button
      type="button"
      disabled={follow.isPending}
      onClick={() => (signedIn ? follow.mutate() : router.push("/auth"))}
      className={cn(
        button,
        active ? "bg-background" : "bg-foreground text-background",
      )}
    >
      {active ? (
        <UserCheck aria-hidden className="size-4" />
      ) : (
        <UserPlus aria-hidden className="size-4" />
      )}
      {status === "accepted"
        ? tp("following")
        : status === "pending"
          ? tp("requestPending")
          : t("follow")}
    </button>
  );
}

export interface AuthorCardData {
  name: string;
  username: string;
  avatarUrl: string | null;
  bio: string | null;
  memberSince: string | null;
  memberId: string;
  /** Published documents, when known. */
  documentsCount?: number;
  /** A few of the author's other texts. */
  recent?: { title: string; href: string }[];
  socials?: { label: string; href: string }[];
}

function Muted({
  paper,
  className,
  children,
}: {
  paper?: PaperColors | null;
  className?: string;
  children: ReactNode;
}) {
  return (
    <p
      className={cn(className, !paper && "text-muted-foreground")}
      style={paper ? { color: paper.muted } : undefined}
    >
      {children}
    </p>
  );
}

/** The author card's look, without data fetching (the lab renders it with fixed data). */
export function AuthorCardView({
  author,
  model = "classic",
  paper,
  actions,
}: {
  author: AuthorCardData;
  model?: BadgeModel;
  /** The document's paper colors; omit for the default card surface. */
  paper?: PaperColors | null;
  actions?: ReactNode;
}) {
  const t = useTranslations("reader");
  const tp = useTranslations("profile");
  const format = useFormatter();
  const meta = [
    author.memberSince &&
      tp("memberSince", {
        date: format.dateTime(new Date(author.memberSince), {
          dateStyle: "medium",
          timeZone: "UTC",
        }),
      }),
    author.documentsCount !== undefined &&
      t("publications", { count: author.documentsCount }),
  ].filter(Boolean);

  return (
    <div
      className={cn(
        "grid gap-6 border-t p-5 md:grid-cols-[auto_1fr] md:items-start md:p-6",
        !paper && "border-foreground",
      )}
      style={
        paper
          ? {
              background: paper.bg,
              color: paper.text,
              borderColor: paper.border,
            }
          : undefined
      }
    >
      {/* zoom (not scale) so the smaller badge also takes less room in the grid. */}
      <div className="mx-auto w-fit max-w-full [zoom:0.8] md:mx-0">
        {author.memberSince && (
          <Badge
            model={model}
            data={{
              name: author.name,
              handle: author.username,
              avatarUrl: author.avatarUrl,
              memberSince: author.memberSince,
              memberId: author.memberId,
            }}
          />
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        <div>
          <p className="text-2xl font-medium tracking-tight">{author.name}</p>
          <Muted paper={paper} className="font-mono text-sm">
            @{author.username}
          </Muted>
        </div>
        {author.bio && <p className="max-w-prose text-sm">{author.bio}</p>}
        {meta.length > 0 && (
          <Muted
            paper={paper}
            className="font-mono text-[0.68rem] uppercase tracking-wider"
          >
            {meta.join(" · ")}
          </Muted>
        )}
        {author.socials && author.socials.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {author.socials.map((social) => (
              <li key={social.href}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex border border-current/30 px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-wider no-underline hover:border-current focus-visible:outline-solid"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        )}
        {author.recent && author.recent.length > 0 && (
          <div>
            <Muted
              paper={paper}
              className="mb-2 font-mono text-[0.68rem] uppercase tracking-wider"
            >
              {t("moreFrom", { name: author.name })}
            </Muted>
            <ul className="flex flex-col border-t border-current/20">
              {author.recent.map((doc) => (
                <li key={doc.href} className="border-b border-current/20">
                  <Link
                    href={doc.href}
                    className="block py-2 text-sm no-underline hover:underline focus-visible:outline-solid"
                  >
                    {doc.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}

const SOCIAL_LABELS: Record<string, string> = {
  twitter: "X",
  github: "GitHub",
  linkedin: "LinkedIn",
  website: "Site",
};

function AuthorCard({
  author,
  currentSlug,
}: {
  author: DocumentAuthor;
  currentSlug: string;
}) {
  const t = useTranslations("reader");
  const { data: profile } = useProfile(author.username);
  const { data: documents } = useAuthorDocuments(author.username, {
    limit: 4,
  });
  const firstPage = documents?.pages[0];

  return (
    <AuthorCardView
      author={{
        name: author.displayName || author.username,
        username: author.username,
        avatarUrl: author.avatarUrl,
        bio: profile?.bio ?? null,
        memberSince: profile?.createdAt ?? null,
        // shortcut: the public profile has no member number yet; show it once the API returns one.
        memberId: "—",
        documentsCount: firstPage?.total,
        recent: firstPage?.items
          .filter((doc) => doc.slug !== currentSlug)
          .slice(0, 3)
          .map((doc) => ({
            title: doc.title,
            href: `/${author.username}/${doc.slug}`,
          })),
        socials: Object.entries(profile?.socialLinks ?? {})
          .filter(
            ([, url]) => typeof url === "string" && url.startsWith("http"),
          )
          .map(([network, url]) => ({
            label: SOCIAL_LABELS[network] ?? network,
            href: url as string,
          })),
      }}
      actions={
        <>
          <FollowButton username={author.username} />
          <Link
            href={`/${author.username}`}
            className={cn(
              button,
              "border-border no-underline hover:border-foreground",
            )}
          >
            {t("viewProfile")}
          </Link>
        </>
      }
    />
  );
}

/** The collapsible shell, shared by the reader and the lab: one framed box, the card opens inside it. */
export function AuthorAccordion({
  name,
  avatarUrl,
  children,
}: {
  name: string;
  avatarUrl?: string | null;
  children: ReactNode;
}) {
  const t = useTranslations("reader");
  return (
    <Accordion className="mt-8">
      <AccordionItem
        value="author"
        className="background-texture border border-foreground bg-background shadow-xl"
      >
        <AccordionTrigger className="items-center gap-4 rounded-none border-0 px-4 py-3 transition-colors hover:bg-foreground/[0.04] hover:no-underline focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground **:data-[slot=accordion-trigger-icon]:hidden md:px-5">
          <Avatar className="size-11 rounded-xs after:rounded-xs">
            <AvatarImage
              src={avatarUrl ?? undefined}
              alt=""
              className="rounded-xs"
            />
            <AvatarFallback className="rounded-xs bg-foreground font-sans text-base font-bold text-background">
              {name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-mono text-[0.62rem] font-normal uppercase tracking-[0.18em] text-muted-foreground">
              {t("moreAbout")}
            </span>
            <span className="truncate text-lg font-medium tracking-tight">
              {name}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center border border-foreground transition-transform duration-200 group-aria-expanded/accordion-trigger:rotate-45 group-aria-expanded/accordion-trigger:bg-foreground group-aria-expanded/accordion-trigger:text-background motion-reduce:transition-none"
          >
            <Plus className="size-4" />
          </span>
        </AccordionTrigger>
        <AccordionContent className="pb-0 [&_a]:no-underline [&_p:not(:last-child)]:mb-0">
          {children}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

/** "Ver mais sobre [autor]" after the text: opens the author's badge and details. */
export function AuthorMore({
  author,
  currentSlug,
}: {
  author: DocumentAuthor;
  currentSlug: string;
}) {
  return (
    <AuthorAccordion
      name={author.displayName || author.username}
      avatarUrl={author.avatarUrl}
    >
      <AuthorCard author={author} currentSlug={currentSlug} />
    </AuthorAccordion>
  );
}
