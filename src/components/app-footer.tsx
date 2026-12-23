"use client";
import { ArrowUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { FEED_TYPES, TYPE_THEME } from "@/components/feed/cards/card-theme";
import { useHasApp } from "@/features/apps/queries";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";

const LINK =
  "inline-flex items-center gap-2 rounded-xs py-1 underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-current";

const TYPE_LABEL = {
  article: "articles",
  tutorial: "tutorials",
  project: "projects",
} as const;

/** Footer of the inner pages: a folder in the theme's ink, closing the desk. The home has its own (SiteFooter). */
export function AppFooter() {
  const t = useTranslations("footer");
  const tc = useTranslations("commandBar");
  const username = useAuthStore((s) => s.user?.username);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasNotebook = useHasApp("notebook", isAuthenticated) === true;

  const own =
    isAuthenticated && username
      ? [
          { href: "/dashboard", label: "Dashboard" },
          { href: "/write", label: tc("write") },
          ...(hasNotebook
            ? [{ href: "/notebook", label: tc("notebook") }]
            : []),
          { href: `/${username}`, label: tc("myProfile") },
          { href: "/account", label: tc("account") },
        ]
      : [
          { href: "/auth", label: t("signIn") },
          { href: "/auth?mode=register", label: t("signUp") },
        ];

  return (
    <footer className="relative z-10 mt-auto pt-16 font-mono text-xs uppercase tracking-wider text-background print:hidden">
      {/* 208×40, ending in the same curve as the profile's and the editor's folders. */}
      <div className="flex h-[40px] w-[208px] items-center bg-foreground pl-4 background-texture [clip-path:path('M0_0H144C176_0_176_40_208_40H0Z')] md:pl-8">
        <Link
          href="/feed"
          className={cn(LINK, "font-sans text-base font-bold normal-case")}
        >
          <Image
            src="/blklight-white.svg"
            alt=""
            width={18}
            height={18}
            className="dark:invert"
          />
          Blklight
        </Link>
      </div>

      <div className="bg-foreground px-4 pt-8 pb-5 background-texture md:px-8 md:pt-12 md:pb-6">
        <div className="flex flex-col gap-x-12 gap-y-4 lg:flex-row lg:items-start lg:justify-between">
          <nav aria-label={t("read")}>
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              <li>
                <Link href="/feed" className={LINK}>
                  {t("feed")}
                </Link>
              </li>
              {FEED_TYPES.map((type) => (
                <li key={type}>
                  <Link href={`/feed?type=${type}`} className={LINK}>
                    <span
                      aria-hidden
                      className={cn("size-2.5", TYPE_THEME[type].solid)}
                    />
                    {t(TYPE_LABEL[type])}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={t("account")}>
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {own.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={LINK}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-8 md:mt-16 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-dashed border-current/40 pt-5">
          <span>© Blklight · {t("madeIn")}</span>
          <div className="flex flex-wrap gap-x-6">
            <Link href="/about" className={LINK}>
              {t("about")}
            </Link>
            <Link href="/verificar" className={LINK}>
              {t("verify")}
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0 })}
              className={cn(LINK, "uppercase tracking-wider")}
            >
              {t("toTop")}
              <ArrowUp aria-hidden className="size-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
