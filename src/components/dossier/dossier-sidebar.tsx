"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import type {
  DossierSection,
  DossierSheetData,
} from "@/features/dossier/types";
import { cn } from "@/lib/utils";
import { INDEX_TAB_W, INDEX_W } from "./geometry";

interface IndexTabProps {
  expanded?: boolean;
  onToggle?: () => void;
}

/**
 * The tab on the index's right edge, same paper. Only drawn inside the cover;
 * at the side of the screen it is the button that slides the index in and out.
 */
function IndexTab({ expanded, onToggle }: IndexTabProps) {
  const t = useTranslations("trail");
  const className =
    "absolute top-16 left-full flex h-36 items-center justify-center bg-background font-mono text-[0.68rem] font-bold uppercase tracking-[0.18em] text-foreground background-texture [clip-path:polygon(0_0,100%_0.85rem,100%_calc(100%-0.85rem),0_100%)]";
  const style = { width: INDEX_TAB_W, marginLeft: -1 };
  const label = (
    <span className="[writing-mode:vertical-rl]">{t("index")}</span>
  );
  return onToggle ? (
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onToggle}
      className={cn(
        className,
        "hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring",
      )}
      style={style}
    >
      {label}
    </button>
  ) : (
    <div aria-hidden className={className} style={style}>
      {label}
    </div>
  );
}

/**
 * The index, set like a memo: big title, mono meta line, numbered ruled rows.
 * Clipped inside the cover until the first sheet is turned; then at the left
 * of the screen, and while reading.
 */
export function DossierSidebar({
  code,
  status,
  sections,
  sheets,
  currentIndex,
  readIds,
  expandCurrent,
  onSelect,
  tab,
  className,
}: {
  code: string;
  /** Inked on the header as a small rubber stamp. */
  status?: string;
  sections: DossierSection[];
  sheets: DossierSheetData[];
  currentIndex: number;
  readIds: ReadonlySet<string>;
  /** Show the current document's headings (reading mode). */
  expandCurrent?: boolean;
  onSelect: (index: number) => void;
  /** At the side of the screen: the tab is the button that opens and puts away. */
  tab?: Required<IndexTabProps>;
  className?: string;
}) {
  const t = useTranslations("trail");
  const put = tab && !tab.expanded ? true : undefined;
  const navRef = useRef<HTMLElement>(null);
  const groups = [
    ...sections.map((s) => ({
      section: s as DossierSection | undefined,
      id: s.id,
    })),
    { section: undefined, id: undefined },
  ]
    .map((g) => ({
      ...g,
      items: sheets
        .map((sheet, index) => ({ sheet, index }))
        .filter(({ sheet }) => sheet.sectionId === g.id),
    }))
    .filter((g) => g.items.length > 0);
  const done = sheets.filter((s) => readIds.has(s.id)).length;

  useEffect(() => {
    const nav = navRef.current;
    const row = nav?.querySelector<HTMLElement>(`[data-row="${currentIndex}"]`);
    if (!nav || !row) return;
    const top = row.offsetTop - nav.clientHeight / 3;
    nav.scrollTo({ top, behavior: "smooth" });
  }, [currentIndex]);

  return (
    <div className="relative h-full" style={{ width: INDEX_W }}>
      <div className="h-full" aria-hidden={put} inert={put}>
        <PaperSurface
          paperColors={null}
          paperTexture={{ type: "none", opacity: 0 }}
          textureStyle={{}}
          grains={["background-texture"]}
          className={cn(
            "h-full rounded-[1rem] border-0 bg-background text-foreground shadow-lg",
            className,
          )}
          contentClassName="flex h-full flex-col"
        >
          <header className="px-5 pt-6 pb-3">
            <div className="flex items-start justify-between gap-3">
              <p className="text-3xl font-semibold tracking-tight">
                {t("index")}
              </p>
              {status && (
                <span className="mt-1 -rotate-6 rounded-[3px] border-2 border-current px-1.5 py-0.5 font-mono text-[0.55rem] font-bold uppercase tracking-[0.2em] text-[oklch(0.5_0.17_27)] opacity-80 mix-blend-multiply dark:text-[oklch(0.7_0.15_27)] dark:mix-blend-normal">
                  {status}
                </span>
              )}
            </div>
            <div className="mt-3 flex justify-between font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground">
              <span>{t("memo", { code })}</span>
              <span>
                {t("readCount", { read: done, total: sheets.length })}
              </span>
            </div>
          </header>
          <nav
            ref={navRef}
            aria-label={t("index")}
            className="relative mr-3 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-2 pb-8 pl-5 font-mono text-[0.72rem] uppercase [mask-image:linear-gradient(transparent,#000_0.75rem,#000_calc(100%-2rem),transparent)] dossier-scroll"
          >
            {groups.map((g, gi) => (
              <div key={g.id ?? "_"} className="pt-4">
                {g.section && (
                  <p className="text-[0.6rem] tracking-[0.2em]">
                    <span
                      className="px-1 py-0.5 text-[oklch(0.18_0_0)] [box-decoration-break:clone]"
                      style={{ background: g.section.color }}
                    >
                      {String(gi + 1).padStart(2, "0")} — {g.section.title}
                    </span>
                  </p>
                )}
                <ol>
                  {g.items.map(({ sheet, index }) => {
                    const current = index === currentIndex;
                    return (
                      <li key={sheet.id} data-row={index}>
                        <button
                          type="button"
                          aria-current={current ? "true" : undefined}
                          onClick={() => onSelect(index)}
                          className={cn(
                            "flex w-full items-baseline gap-2 border-b-2 border-foreground/20 pt-3 pb-1 text-left tracking-wider shadow-[0_1px_0_rgb(255_255_255/0.5)] hover:border-foreground/50 focus-visible:outline-2 focus-visible:outline-ring dark:shadow-none",
                            current
                              ? "border-foreground font-bold"
                              : "text-foreground/75",
                          )}
                        >
                          <span className="w-6 shrink-0 text-muted-foreground">
                            {index + 1}.
                          </span>
                          <span className="flex-1 leading-snug">
                            {sheet.title}
                          </span>
                          {readIds.has(sheet.id) && (
                            <span className="shrink-0">
                              <span aria-hidden>✓</span>
                              <span className="sr-only">{t("read")}</span>
                            </span>
                          )}
                        </button>
                        {current && expandCurrent && (
                          <ol className="mt-2 mb-1 ml-8 space-y-1 border-l border-foreground/25 pl-2 text-[0.68rem] normal-case">
                            {sheet.headings.map((h) => (
                              <li
                                key={h.id}
                                className={cn(h.level === 3 && "pl-3")}
                              >
                                <a
                                  href={`#${h.id}`}
                                  className="text-muted-foreground hover:text-foreground hover:underline"
                                >
                                  {h.text}
                                </a>
                              </li>
                            ))}
                          </ol>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </nav>
        </PaperSurface>
      </div>
      <IndexTab {...tab} />
    </div>
  );
}
