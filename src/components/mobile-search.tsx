"use client";

import { Command } from "cmdk";
import { Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import {
  BAR_FITS,
  entryFilter,
  isSearchKey,
} from "@/components/command-menu-parts";
import { CommandResults } from "@/components/command-results";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCommandSearch } from "@/components/use-command-search";
import { cn } from "@/lib/utils";

const ICON_BUTTON =
  "flex shrink-0 cursor-pointer items-center justify-center rounded-xs text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground";

/** The command bar's search where the navbar has no room for it: a button that opens it full screen. */
export function MobileSearch({ className }: { className?: string }) {
  const t = useTranslations("commandBar");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isSearchKey(e) && !window.matchMedia(BAR_FITS).matches) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        aria-label={t("label")}
        className={cn(ICON_BUTTON, "size-10", className)}
      >
        <Search className="size-4" aria-hidden />
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        initialFocus={inputRef}
        className="inset-0 z-[120] block h-dvh max-w-none translate-x-0 translate-y-0 rounded-none p-0 ring-0 background-texture sm:max-w-none data-open:zoom-in-100 data-closed:zoom-out-100"
      >
        <DialogTitle className="sr-only">{t("label")}</DialogTitle>
        <Panel inputRef={inputRef} onClose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function Panel({
  inputRef,
  onClose,
}: {
  inputRef: React.RefObject<HTMLInputElement | null>;
  onClose: () => void;
}) {
  const t = useTranslations("commandBar");
  const rootRef = useRef<HTMLDivElement>(null);
  const search = useCommandSearch({ open: true, rootRef, onClose });
  return (
    <Command
      ref={rootRef}
      loop
      filter={entryFilter}
      value={search.marked}
      onValueChange={search.setMarked}
      label={t("label")}
      onPointerMove={search.keepMark}
      onKeyDown={(e) => {
        if (e.key.startsWith("Arrow")) search.keepMark();
      }}
      className="relative z-2 flex h-full flex-col"
    >
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-foreground pl-4 pr-1">
        <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        {/* 16px letters: iOS zooms the page into any smaller field. */}
        <Command.Input
          ref={inputRef}
          value={search.query}
          onValueChange={search.setQuery}
          placeholder={t("placeholder")}
          aria-label={t("label")}
          enterKeyHint="go"
          className="h-full min-w-0 flex-1 text-ellipsis bg-transparent font-mono text-base outline-none placeholder:text-muted-foreground"
        />
        <DialogClose
          aria-label={t("close")}
          className={cn(ICON_BUTTON, "size-11")}
        >
          <X className="size-5" aria-hidden />
        </DialogClose>
      </div>
      {/* The on-screen keyboard covers the last rows: dragging the list puts it away. */}
      <div
        className="min-h-0 flex-1"
        onTouchMove={() => inputRef.current?.blur()}
      >
        <CommandResults
          search={search}
          className="h-full pb-[env(safe-area-inset-bottom)]"
        />
      </div>
    </Command>
  );
}
