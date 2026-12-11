"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { href: "/account", key: "profile" },
  { href: "/account/privacy", key: "privacy" },
  { href: "/account/security", key: "security" },
  { href: "/account/preferences", key: "preferences" },
  { href: "/account/apps", key: "apps" },
] as const;

/** Settings frame: section list on the left (a strip on mobile), the section on the right. */
export function AccountShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("account.nav");
  const pathname = usePathname();

  return (
    <div className="grid w-full gap-8 px-4 py-10 md:grid-cols-[13rem_minmax(0,1fr)] md:px-10 lg:gap-16">
      <nav
        aria-label={t("label")}
        className="md:sticky md:top-24 md:self-start"
      >
        <p className="mb-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
          {t("label")}
        </p>
        <ul className="flex gap-1 overflow-x-auto md:flex-col">
          {SECTIONS.map(({ href, key }) => {
            const active = pathname === href;
            return (
              <li key={href} className="shrink-0">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "block rounded-xs border px-3 py-2 text-sm outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground",
                    active
                      ? "border-foreground bg-foreground text-background"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
                  )}
                >
                  {t(key)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="min-w-0 max-w-3xl animate-fade-in">{children}</div>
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
        tone === "danger" ? "border-destructive" : "border-foreground",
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
