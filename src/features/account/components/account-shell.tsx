"use client";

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
      { href: "/account", key: "profile" },
      { href: "/account/experience", key: "experience" },
      { href: "/account/privacy", key: "privacy" },
      { href: "/account/security", key: "security" },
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
    <div className="grid w-full gap-8 px-4 py-10 md:grid-cols-[15rem_minmax(0,1fr)] md:px-10 lg:gap-16">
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
                          "block rounded-xs border-l-2 px-3 py-1.5 text-sm outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground",
                          active
                            ? "border-foreground bg-foreground/5 font-medium text-foreground"
                            : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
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
      <div className="min-w-0 max-w-4xl animate-fade-in">{children}</div>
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
    <div className="hidden items-center gap-3 border-b border-border pb-5 md:flex">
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

/** One settings block: title, lead line and its content under a rule. */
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
  return (
    <section
      className={cn(
        "mb-12 border-t pt-6",
        tone === "danger" ? "border-destructive" : "border-border",
      )}
    >
      <h2
        className={cn(
          "font-sans text-xl font-bold tracking-tight",
          tone === "danger" && "text-destructive",
        )}
      >
        {title}
      </h2>
      {lead && (
        <p className="mt-1 mb-6 text-sm text-muted-foreground">{lead}</p>
      )}
      {!lead && <div className="mb-6" />}
      {children}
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
    <header className="mb-10">
      <h1 className="font-sans text-4xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 text-muted-foreground">{lead}</p>
    </header>
  );
}
