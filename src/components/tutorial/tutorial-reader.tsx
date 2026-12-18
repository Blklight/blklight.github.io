"use client";

import { PencilRuler } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  type ComponentProps,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { typeTheme } from "@/components/feed/cards/card-theme";
import { ArticleReader } from "@/components/notes/article-reader";
import { toolbarButton } from "@/components/notes/marker-toggle";
import { cn } from "@/lib/utils";
import { ExercisesPanel } from "./exercises-panel";

/**
 * A tutorial: the text reads as any article, and a button opens its exercises beside it. The text stays
 * mounted, so opening and closing keeps the place and the highlights.
 */
export function TutorialReader({
  exercises,
  onSubmit,
  signInHref,
  actions,
  after,
  ...reader
}: Omit<ComponentProps<typeof ArticleReader>, "side"> &
  Omit<ComponentProps<typeof ExercisesPanel>, "onClose">) {
  const t = useTranslations("exercises");
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);
  const count = t("count", { count: exercises.length });

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    trigger.current = event.currentTarget;
    setOpen(!open);
  };
  const close = () => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const button = (
    <button
      type="button"
      aria-expanded={open}
      onClick={toggle}
      className={cn(
        toolbarButton,
        typeTheme("tutorial").solid,
        "cursor-pointer",
      )}
    >
      <PencilRuler aria-hidden className="size-3.5" />
      {t("practice")} <span className="opacity-80">{count}</span>
    </button>
  );

  return (
    <ArticleReader
      {...reader}
      actions={
        <div className="flex flex-wrap gap-1.5">
          {button}
          {actions}
        </div>
      }
      after={
        <>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-foreground bg-background p-5">
            <p className="font-semibold">{t("endTitle")}</p>
            {button}
          </div>
          {after}
        </>
      }
      side={
        open && (
          <ExercisesPanel
            exercises={exercises}
            onSubmit={onSubmit}
            signInHref={signInHref}
            onClose={close}
          />
        )
      }
    />
  );
}
