import Image from "next/image";
import { cn } from "@/lib/utils";

export type BindingKind = "trail" | "book";

export interface SpineData {
  kind: BindingKind;
  /** Small label at the top (e.g. "Trilha"). */
  label: string;
  title: string;
  /** Mono line under the title (e.g. "Ana Ribeiro · TRL-001"). */
  meta?: string;
  /** Bands at the top, one per tab color. */
  colors?: string[];
}

/**
 * Width of a spine: a trail is thin and grows a little with its documents, a
 * book is thicker and grows with its chapters. Clamped so a long one never
 * squeezes the folder.
 */
export function spineWidth(kind: BindingKind, count: number): number {
  const [base, step, min, max] =
    kind === "trail" ? [30, 2, 36, 60] : [44, 3, 52, 110];
  return Math.min(max, Math.max(min, base + step * count));
}

/**
 * The spine of a trail or book, read top to bottom: label, title, meta, then
 * the publisher at the foot (as on a printed spine). Fills its box; the
 * caller sets width and height. Visual details are open (see DOSSIE-PLANO).
 */
export function Spine({
  data,
  className,
  style,
}: {
  data: SpineData;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={cn(
        "dossier-board relative flex h-full flex-col items-center overflow-hidden py-3 text-[oklch(0.92_0.012_85)]",
        className,
      )}
      style={style}
    >
      {data.colors && data.colors.length > 0 && (
        <div aria-hidden className="absolute inset-x-0 top-0 flex h-1.5">
          {data.colors.map((color) => (
            <span
              key={color}
              className="flex-1"
              style={{ background: color }}
            />
          ))}
        </div>
      )}
      <span className="mt-1 font-mono text-[0.5rem] uppercase tracking-[0.15em] opacity-70">
        {data.label}
      </span>
      <span className="mt-3 min-h-0 flex-1 overflow-hidden text-ellipsis whitespace-nowrap text-sm font-semibold leading-none [writing-mode:vertical-rl]">
        {data.title}
      </span>
      {data.meta && (
        <span className="mt-3 max-h-[35%] overflow-hidden text-ellipsis whitespace-nowrap font-mono text-[0.55rem] uppercase tracking-[0.12em] opacity-70 [writing-mode:vertical-rl]">
          {data.meta}
        </span>
      )}
      <span className="mt-3 font-mono text-[0.55rem] font-bold uppercase tracking-[0.2em] [writing-mode:vertical-rl]">
        Blklight
      </span>
      <Image
        src="/blklight-light.svg"
        alt=""
        width={16}
        height={16}
        className="mt-2"
      />
    </div>
  );
}
