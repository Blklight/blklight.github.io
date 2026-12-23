"use client";

import {
  BookOpen,
  Hammer,
  Languages,
  LayoutDashboard,
  LogIn,
  Monitor,
  Moon,
  Newspaper,
  NotebookPen,
  PenLine,
  Rss,
  Settings,
  Sun,
  UserPlus,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import {
  type Entry,
  TILE_INK,
  TILE_NOTEBOOK,
} from "@/components/command-menu-parts";
import { typeTheme } from "@/components/feed/cards/card-theme";
import { kindByType } from "@/features/documents/document-kinds";
import { useAuthStore } from "@/store/useAuthStore";
import {
  LANGUAGE_NAMES,
  LANGUAGES,
  useLanguageStore,
} from "@/store/useLanguageStore";

/** The fixed rows of the search; each one closes it before acting. */
export function useCommandEntries({
  hasNotebook,
  close,
}: {
  hasNotebook: boolean;
  close: () => void;
}) {
  const t = useTranslations("commandBar");
  const tAuth = useTranslations("auth");
  const tk = useTranslations("kinds");
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  const router = useRouter();
  const { setTheme } = useTheme();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const go = (href: string) => () => {
    close();
    router.push(href);
  };

  const navigate: Entry[] = [
    {
      id: "feed",
      title: "Feed",
      hint: t("feedHint"),
      icon: <Rss />,
      tile: TILE_INK,
      keywords: ["inicio", "home"],
      run: go("/feed"),
    },
    ...(isAuthenticated
      ? [
          {
            id: "write",
            title: t("write"),
            hint: t("writeHint"),
            icon: <PenLine />,
            tile: "bg-blklight-400 text-dark",
            keywords: ["novo", "editor", "criar"],
            run: go("/write"),
          },
          ...(["article", "tutorial", "project"] as const).map((type) => {
            const kind = kindByType(type);
            return {
              id: `new-${kind.slug}`,
              title: tk(`${type}.newLabel`),
              hint: tk(`${type}.description`),
              icon: <PenLine />,
              tile: typeTheme(type).solid,
              keywords: ["novo", "criar", "escrever"],
              run: go(`/write/${kind.slug}`),
            };
          }),
          ...(hasNotebook
            ? [
                {
                  id: "notebook",
                  title: t("notebook"),
                  hint: t("notebookHint"),
                  icon: <NotebookPen />,
                  tile: TILE_NOTEBOOK,
                  keywords: ["caderno", "notas", "páginas"],
                  run: go("/notebook"),
                },
              ]
            : []),
          {
            id: "dashboard",
            title: "Dashboard",
            hint: t("dashboardHint"),
            icon: <LayoutDashboard />,
            tile: TILE_INK,
            run: go("/dashboard"),
          },
          ...(user?.username
            ? [
                {
                  id: "profile",
                  title: t("myProfile"),
                  hint: `@${user.username}`,
                  icon: <UserRound />,
                  tile: TILE_INK,
                  run: go(`/${user.username}`),
                },
              ]
            : []),
          {
            id: "account",
            title: t("account"),
            hint: t("accountHint"),
            icon: <Settings />,
            tile: TILE_INK,
            keywords: ["configurações", "sair"],
            run: go("/account"),
          },
        ]
      : [
          {
            id: "login",
            title: tAuth("signIn"),
            icon: <LogIn />,
            tile: TILE_INK,
            keywords: ["login"],
            run: go("/auth"),
          },
          {
            id: "register",
            title: tAuth("signUp"),
            icon: <UserPlus />,
            tile: "bg-blklight-400 text-dark",
            keywords: ["cadastro", "registrar"],
            run: go("/auth?mode=register"),
          },
        ]),
  ];

  const explore: Entry[] = [
    {
      id: "type-article",
      title: t("articles"),
      hint: t("articlesHint"),
      icon: <Newspaper />,
      tile: typeTheme("article").solid,
      run: go("/feed?type=article"),
    },
    {
      id: "type-tutorial",
      title: t("tutorials"),
      hint: t("tutorialsHint"),
      icon: <BookOpen />,
      tile: typeTheme("tutorial").solid,
      run: go("/feed?type=tutorial"),
    },
    {
      id: "type-project",
      title: t("projects"),
      hint: t("projectsHint"),
      icon: <Hammer />,
      tile: typeTheme("project").solid,
      run: go("/feed?type=project"),
    },
  ];

  const theme = (value: string) => () => {
    setTheme(value);
    close();
  };
  const appearance: Entry[] = [
    {
      id: "theme-light",
      title: t("themeLight"),
      icon: <Sun />,
      tile: "bg-light text-dark",
      keywords: ["light"],
      run: theme("light"),
    },
    {
      id: "theme-dark",
      title: t("themeDark"),
      icon: <Moon />,
      tile: "bg-dark text-light",
      keywords: ["dark"],
      run: theme("dark"),
    },
    {
      id: "theme-book",
      title: t("themeBook"),
      hint: t("themeBookHint"),
      icon: <BookOpen />,
      tile: "bg-sepia text-dark",
      keywords: ["book", "sepia"],
      run: theme("book"),
    },
    {
      id: "theme-system",
      title: t("themeSystem"),
      icon: <Monitor />,
      tile: TILE_INK,
      keywords: ["system", "auto"],
      run: theme("system"),
    },
  ];

  const languages: Entry[] = LANGUAGES.map((lang) => ({
    id: `language-${lang}`,
    title: LANGUAGE_NAMES[lang],
    icon: <Languages />,
    tile: TILE_INK,
    keywords: ["idioma", "language", "língua", lang],
    run: () => {
      setLanguage(lang);
      close();
    },
  }));

  return { go, navigate, explore, appearance, languages };
}
