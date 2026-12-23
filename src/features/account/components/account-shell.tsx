"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useCurrentProfile } from "@/features/profile/queries";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";

const GROUPS = [
  {
    key: "groupAccount",
    items: [
      { href: "/account/security", key: "security" },
      { href: "/account/privacy", key: "privacy" },
    ],
  },
  {
    key: "groupPlatform",
    items: [
      { href: "/account/preferences", key: "preferences" },
      { href: "/account/apps", key: "apps" },
    ],
  },
] as const;

/** Settings frame: who you are and the grouped section list on the left (a strip on mobile), the section on the right. */
export function AccountShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("account.nav");
  const pathname = usePathname();

  return (
    <div className="grid w-full grid-cols-1 gap-8 px-4 py-10 md:grid-cols-[15rem_minmax(0,1fr)] md:px-10 lg:gap-16">
      <nav
        aria-label={t("label")}
        className="flex flex-col gap-6 md:sticky md:top-24 md:self-start"
      >
        <Identity />
        <div className="flex gap-1 overflow-x-auto md:flex-col md:gap-6">
          {GROUPS.map((group) => (
            <div key={group.key} className="flex gap-1 md:flex-col">
              <p className="mb-1 hidden font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground md:block">
                {t(group.key)}
              </p>
              <ul className="flex gap-1 md:flex-col">
                {group.items.map(({ href, key }) => {
                  const active = pathname === href;
                  return (
                    <li key={href} className="shrink-0">
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "block rounded-xs px-3 py-1.5 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground",
                          active
                            ? "bg-foreground font-medium text-background"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground",
                        )}
                      >
                        {t(key)}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>
      <div className="min-w-0 max-w-6xl animate-fade-in">{children}</div>
    </div>
  );
}

function Identity() {
  const t = useTranslations("account");
  const user = useAuthStore((s) => s.user);
  const { data: profile } = useCurrentProfile(Boolean(user));
  if (!user) return null;
  const name = profile?.displayName || user.username;

  return (
    <div className="hidden flex-col gap-3 border-b-2 border-foreground pb-5 md:flex">
      <div className="flex items-center gap-3">
        <Avatar className="size-11 rounded-xs">
          <AvatarImage
            src={profile?.avatarUrl ?? undefined}
            alt=""
            className="rounded-xs"
          />
          <AvatarFallback className="rounded-xs">
            {name.slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{name}</p>
          <Link
            href={`/${user.username}`}
            className="block truncate font-mono text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            @{user.username} · {t("viewProfileShort")}
          </Link>
        </div>
      </div>
      <Link
        href="/profile/edit"
        className="flex h-9 items-center justify-between gap-2 rounded-xs border border-foreground px-3 font-mono text-xs uppercase tracking-wider outline-none hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-foreground"
      >
        {t("editPublicProfile")}
        <ArrowUpRight className="size-4" aria-hidden />
      </Link>
    </div>
  );
}

/** A setting on one line: what it is on the left, its control on the right; stacks on mobile. */
export function SettingRow({
  label,
  description,
  htmlFor,
  children,
}: {
  label: string;
  description?: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-border py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
      <div className="min-w-0">
        {htmlFor ? (
          <label htmlFor={htmlFor} className="text-sm font-medium">
            {label}
          </label>
        ) : (
          <p className="text-sm font-medium">{label}</p>
        )}
        {description && (
          <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

/**
 * The page's settings as one printed form: an ink strip on top, then one
 * numbered row per setting (CSS counter), title and lead left, control right.
 */
export function SettingsSheet({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const t = useTranslations("account");
  const user = useAuthStore((s) => s.user);
  return (
    <div className="background-texture mb-12 border-2 border-foreground bg-light [counter-reset:row] dark:bg-dark book:bg-sepia">
      <div className="letterhead-grain-noise letterhead-grain-overlay flex items-center justify-between gap-4 bg-foreground px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-background">
        <span>
          {t("sheet")} · {label}
        </span>
        {user && <span className="truncate">@{user.username}</span>}
      </div>
      {children}
    </div>
  );
}

/** One row of the sheet. Danger rows are solid crimson from edge to edge. */
export function SettingsSection({
  title,
  lead,
  tone,
  children,
}: {
  title: string;
  lead?: string;
  tone?: "danger";
  children: React.ReactNode;
}) {
  const danger = tone === "danger";
  return (
    <section
      className={cn(
        "grid border-t [counter-increment:row] md:grid-cols-[15rem_minmax(0,1fr)]",
        danger
          ? "border-crimson-500 bg-crimson-500 text-white"
          : "border-foreground",
      )}
    >
      <div
        className={cn(
          "p-5 md:border-r",
          danger ? "border-white/40" : "border-foreground bg-muted/60",
        )}
      >
        <p
          aria-hidden
          className={cn(
            "font-mono text-xs tabular-nums before:content-[counter(row,decimal-leading-zero)]",
            danger ? "text-white" : "text-muted-foreground",
          )}
        />
        <h2 className="mt-1 font-mono text-sm font-bold uppercase tracking-wider">
          {title}
        </h2>
        {lead && (
          <p
            className={cn(
              "mt-1.5 text-xs leading-relaxed",
              danger ? "text-white" : "text-muted-foreground",
            )}
          >
            {lead}
          </p>
        )}
      </div>
      <div className="flex min-w-0 flex-col items-start justify-center gap-3 p-5 [&>*]:w-full [&>button]:w-auto">
        {children}
      </div>
    </section>
  );
}

export function AccountHeading({
  title,
  lead,
}: {
  title: string;
  lead: string;
}) {
  return (
    <header className="mb-8">
      <h1 className="font-mono text-4xl font-bold uppercase leading-[0.95] tracking-tight text-balance md:text-5xl">
        {title}
      </h1>
      <p className="mt-3 max-w-prose text-sm text-muted-foreground">{lead}</p>
    </header>
  );
}
