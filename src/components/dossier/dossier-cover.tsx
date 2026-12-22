import { useTranslations } from "next-intl";
import type { DossierCoverData } from "@/features/dossier/types";
import { cn } from "@/lib/utils";

export function DossierCover({
  cover,
  readFlags,
  openLabel,
  onOpen,
}: {
  cover: DossierCoverData;
  /** One flag per document, in order. */
  readFlags: boolean[];
  openLabel?: string;
  onOpen: () => void;
}) {
  const t = useTranslations("trail");
  return (
    <div className="dossier-board flex h-full flex-col gap-8 p-14 pl-16">
      <div className="flex justify-between font-mono text-[0.65rem] uppercase tracking-[0.2em] opacity-70">
        <span>{t("archive")}</span>
        <span>{t("readingUse")}</span>
      </div>

      <div className="w-[82%] -rotate-1 bg-[oklch(0.94_0.012_85)] p-4 font-mono text-sm text-[oklch(0.2_0_0)] uppercase shadow-[2px_3px_0_rgb(0_0_0/0.35)] background-texture">
        <div className="flex items-end justify-between border-b border-current pb-2">
          <span className="font-pixel text-[3.4rem] leading-none">
            {cover.code}
          </span>
          <span>
            {t("count", { number: String(readFlags.length).padStart(2, "0") })}
          </span>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 pt-2">
          <dt className="opacity-60">{t("coverTitle")}</dt>
          <dd>{cover.title}</dd>
          <dt className="opacity-60">{t("coverStatus")}</dt>
          <dd>{cover.statusLabel}</dd>
          {cover.subtitle && (
            <>
              <dt className="opacity-60">{t("coverContent")}</dt>
              <dd>{cover.subtitle}</dd>
            </>
          )}
          {cover.author && (
            <>
              <dt className="opacity-60">{t("coverAuthor")}</dt>
              <dd className="wrap-anywhere">{cover.author}</dd>
            </>
          )}
        </dl>
        <div
          aria-hidden
          className="mt-3 h-9 bg-[repeating-linear-gradient(90deg,currentColor_0_2px,transparent_2px_4px,currentColor_4px_5px,transparent_5px_8px,currentColor_8px_11px,transparent_11px_12px)]"
        />
      </div>

      <div className="mt-auto">
        <button
          type="button"
          onClick={onOpen}
          className="mt-2 w-full bg-[oklch(0.94_0.012_85)] py-3 max-md:py-5 font-mono text-xs font-bold uppercase tracking-[0.25em] text-[oklch(0.2_0_0)] [clip-path:polygon(0.75rem_0,100%_0,100%_calc(100%-0.75rem),calc(100%-0.75rem)_100%,0_100%,0_0.75rem)] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
        >
          {openLabel ?? t("openFolder")}
        </button>
      </div>
    </div>
  );
}

/** Segmented reading progress, one segment per document. */
export function DossierProgress({
  readFlags,
  className,
  style,
}: {
  readFlags: boolean[];
  className?: string;
  style?: React.CSSProperties;
}) {
  const t = useTranslations("trail");
  const done = readFlags.filter(Boolean).length;
  return (
    <div
      className={cn(
        "flex items-center gap-3 font-mono text-[0.65rem] uppercase tracking-[0.2em]",
        className,
      )}
      style={style}
    >
      <span>{t("progress")}</span>
      <div
        role="progressbar"
        aria-label={t("readingProgress")}
        aria-valuemin={0}
        aria-valuemax={readFlags.length}
        aria-valuenow={done}
        className="flex flex-1 gap-1"
      >
        {readFlags.map((read, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed-length segments
            key={i}
            className={cn(
              "h-2 flex-1 -skew-x-12",
              read ? "bg-current" : "bg-current/20",
            )}
          />
        ))}
      </div>
      <span>
        {done}/{readFlags.length}
      </span>
    </div>
  );
}
