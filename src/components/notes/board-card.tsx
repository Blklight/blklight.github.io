import type { Annotation } from "@/features/notes/types";

/** A paper's preview on the board: drag to move, click to open it. */
export function BoardCard({
  note,
  label,
}: {
  note: Annotation;
  label: string;
}) {
  return (
    <div className="flex h-full flex-col gap-1.5 overflow-hidden p-3 pt-2 text-left">
      <p className="truncate font-mono text-[0.58rem] font-bold uppercase tracking-[0.18em] opacity-70">
        {label}
      </p>
      {note.anchor && (
        <p className="line-clamp-4 shrink-0 border-current/40 border-l-2 pl-2 font-mono text-xs leading-snug">
          “{note.anchor.exact.trim()}”
        </p>
      )}
      {note.text && (
        <p className="min-h-0 overflow-hidden whitespace-pre-line font-mono text-[0.8rem] leading-snug">
          {note.text}
        </p>
      )}
    </div>
  );
}
