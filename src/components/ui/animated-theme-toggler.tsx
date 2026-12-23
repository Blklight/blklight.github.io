"use client";

import { BookOpen, Laptop, Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useRef } from "react";
import { flushSync } from "react-dom";
import {
  NAV_BUTTON,
  NAV_MENU,
  NAV_MENU_LABEL,
  NAV_MENU_OFFSET,
  NAV_MENU_ROW,
} from "@/components/nav-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

type Theme = "light" | "dark" | "book" | "system";

const OPTIONS: { theme: Theme; Icon: typeof Sun }[] = [
  { theme: "light", Icon: Sun },
  { theme: "dark", Icon: Moon },
  { theme: "book", Icon: BookOpen },
  { theme: "system", Icon: Laptop },
];

export const AnimatedThemeToggler = ({ className }: { className?: string }) => {
  const { theme: current, setTheme } = useTheme();
  const t = useTranslations("theme");
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const label = t("toggle");

  const handleChangeTheme = async (theme: Theme) => {
    if (!buttonRef.current || !document.startViewTransition) {
      setTheme(theme);
      return;
    }

    await document.startViewTransition(() => {
      flushSync(() => {
        setTheme(theme);
      });
    }).ready;

    const { top, left, width, height } =
      buttonRef.current.getBoundingClientRect();
    const y = top + height / 2;
    const x = left + width / 2;
    const right = window.innerWidth - left;
    const bottom = window.innerHeight - top;
    const maxRad = Math.hypot(Math.max(left, right), Math.max(top, bottom));

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${maxRad}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 700,
        easing: "ease-in-out",
        pseudoElement: "::view-transition-new(root)",
      },
    );
  };

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        ref={buttonRef}
        aria-label={label}
        suppressHydrationWarning
        className={cn(NAV_BUTTON, className)}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
          aria-hidden="true"
        >
          <path stroke="none" d="M0 0h24v24H0z" fill="none" />
          <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
          <path d="M12 3l0 18" />
          <path d="M12 9l4.65 -4.65" />
          <path d="M12 14.3l7.37 -7.37" />
          <path d="M12 19.6l8.85 -8.85" />
        </svg>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={NAV_MENU_OFFSET}
        className={cn("w-44", NAV_MENU)}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className={NAV_MENU_LABEL}>
            {t("label")}
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={current}
            onValueChange={(theme: Theme) => handleChangeTheme(theme)}
          >
            {OPTIONS.map(({ theme, Icon }) => (
              <DropdownMenuRadioItem
                key={theme}
                value={theme}
                closeOnClick
                className={cn(
                  NAV_MENU_ROW,
                  theme === current && "bg-foreground/[0.06]",
                )}
              >
                <Icon />
                {t(theme)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
