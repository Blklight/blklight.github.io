"use client";

import { Globe } from "lucide-react";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { ON_DARK } from "@/components/badge/social-row";
import type { ProfilePublic } from "@/types/api.types";
import { SOCIAL_ICON, SOCIAL_LABELS, socialHrefs } from "./social-links";

const HEADING =
  "mb-3 font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground";

/** Side rail of the profile: about, links and join date. */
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

  return (
    <aside className="flex flex-col gap-10 lg:sticky lg:top-24 lg:self-start">
      {(profile.bio || profile.bioPrivate || self) && (
        <section className="border-t-2 border-foreground pt-3">
          <h2 className={HEADING}>{t("about")}</h2>
          {profile.bio ? (
            <p className="whitespace-pre-line text-sm leading-relaxed">
              {profile.bio}
            </p>
          ) : (
            self && (
              <AddLink href={`/${profile.username}?edit=1`}>
                {t("addBio")}
              </AddLink>
            )
          )}
          {profile.bioPrivate && (
            <p className="mt-4 border-l-2 border-foreground pl-3 text-sm text-muted-foreground">
              <span className="mb-0.5 block font-mono text-[0.65rem] uppercase tracking-wider">
                {t("forFollowers")}
              </span>
              {profile.bioPrivate}
            </p>
          )}
        </section>
      )}

      {(links.length > 0 || self) && (
        <section className="border-t-2 border-foreground pt-3">
          <h2 className={HEADING}>{t("links")}</h2>
          {links.length > 0 ? (
            <ul className="flex flex-col gap-1">
              {links.map(({ network, href, display }) => (
                <li key={network}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className="-mx-2 flex items-center gap-3 rounded-xs px-2 py-1.5 text-sm outline-none hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground"
                  >
                    <NetworkIcon network={network} />
                    <span className="sr-only">
                      {SOCIAL_LABELS[network] ?? network}:{" "}
                    </span>
                    <span className="truncate">{display}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <AddLink href={`/${profile.username}?edit=1`}>
              {t("addLinks")}
            </AddLink>
          )}
        </section>
      )}

      {joined && (
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          {t("memberSince", {
            date: format.dateTime(joined, {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            }),
          })}
        </p>
      )}
    </aside>
  );
}

function NetworkIcon({ network }: { network: string }) {
  const icon = SOCIAL_ICON[network];
  if (!icon) return <Globe className="size-4 shrink-0" aria-hidden />;
  const onDark = ON_DARK[icon as keyof typeof ON_DARK];
  return (
    <>
      {/* biome-ignore lint/performance/noImgElement: tiny static SVGs, no optimization to gain */}
      <img
        src={`/social/${icon}.svg`}
        alt=""
        className={`size-4 shrink-0 ${onDark ? "dark:hidden" : ""}`}
      />
      {onDark && (
        // biome-ignore lint/performance/noImgElement: tiny static SVGs, no optimization to gain
        <img
          src={onDark}
          alt=""
          className="hidden size-4 shrink-0 dark:block"
        />
      )}
    </>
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
