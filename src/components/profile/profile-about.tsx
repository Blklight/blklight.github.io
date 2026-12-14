"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { ProfilePublic } from "@/types/api.types";
import { NetworkIcon } from "./network-icon";
import { networkOf, socialHrefs } from "./social-links";

/** A numbered row of the sheet (the number comes from a CSS counter). */
function Row({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "border-t border-foreground px-4 py-4 [counter-increment:row] first-of-type:border-t-0",
        className,
      )}
    >
      <h2 className="mb-2 flex items-baseline gap-2 font-mono text-xs font-bold uppercase tracking-wider before:font-normal before:text-muted-foreground before:tabular-nums before:content-[counter(row,decimal-leading-zero)]">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Side rail of the profile: the user's sheet, with about, links, current job and join date. */
export function ProfileAbout({
  profile,
  joined,
}: {
  profile: ProfilePublic;
  joined: Date | null;
}) {
  const t = useTranslations("profile");
  const format = useFormatter();
  const links = socialHrefs(profile.socialLinks);
  const self = profile.isSelf;
  const job = (profile.experiences ?? []).find((item) => !item.end);
  // On phones the sheet shows only the about row until opened, so the work is not pushed down.
  const [open, setOpen] = useState(false);
  const rest = open ? undefined : "max-lg:hidden";

  return (
    <aside className="background-texture self-start border-2 border-foreground bg-light [counter-reset:row] lg:sticky lg:top-16 dark:bg-dark book:bg-sepia">
      <div className="flex justify-between gap-3 border-b-2 border-foreground px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest">
        <span>{t("sheet")}</span>
        <span className="truncate">@{profile.username}</span>
      </div>

      {(profile.bio || profile.bioPrivate || self) && (
        <Row title={t("about")}>
          {profile.bio ? (
            <p className="whitespace-pre-line text-sm leading-relaxed">
              {profile.bio}
            </p>
          ) : (
            self && (
              <AddLink href="/profile/edit?tab=about">{t("addBio")}</AddLink>
            )
          )}
          {profile.bioPrivate && (
            <p className="mt-4 border-l-2 border-foreground pl-3 text-sm text-muted-foreground">
              <span className="mb-0.5 block font-mono text-xs uppercase tracking-wider">
                {t("forFollowers")}
              </span>
              {profile.bioPrivate}
            </p>
          )}
        </Row>
      )}

      {(links.length > 0 || self) && (
        <Row title={t("links")} className={rest}>
          {links.length > 0 ? (
            <ul className="flex flex-col gap-0.5">
              {links.map(({ network, href, display }) => (
                <li key={network}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="-mx-2 flex items-center gap-2.5 rounded-xs px-2 py-1 text-sm outline-none hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground"
                  >
                    <NetworkIcon network={network} />
                    <span className="sr-only">
                      {networkOf(network)?.label ?? network}:{" "}
                    </span>
                    <span className="truncate">{display}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <AddLink href="/profile/edit?tab=links">{t("addLinks")}</AddLink>
          )}
        </Row>
      )}

      {job && (
        <Row title={t("now")} className={rest}>
          <p className="text-sm font-semibold">{job.title}</p>
          <p className="text-sm text-muted-foreground">
            {job.company} · {t("since", { year: job.start.slice(0, 4) })}
          </p>
        </Row>
      )}

      {joined && (
        <p
          className={cn(
            "border-t border-foreground px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-muted-foreground",
            rest,
          )}
        >
          {t("memberSince", {
            date: format.dateTime(joined, {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            }),
          })}
        </p>
      )}
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full cursor-pointer items-center justify-center gap-1.5 border-t border-foreground px-4 py-2 font-mono text-xs uppercase tracking-wider hover:bg-foreground/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground lg:hidden"
      >
        {open ? t("sheetLess") : t("sheetMore")}
        <ChevronDown
          className={cn("size-3.5 transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>
    </aside>
  );
}

export function AddLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
    >
      {children}
    </Link>
  );
}
