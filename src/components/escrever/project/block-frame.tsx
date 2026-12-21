"use client";

import { Selection } from "@tiptap/pm/state";
import { type NodeViewProps, NodeViewWrapper } from "@tiptap/react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { KeyboardEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const FIELD =
  "w-full min-w-0 border border-foreground/30 bg-background px-2 py-1.5 font-mono text-xs outline-none focus-visible:border-foreground";
export const LABEL =
  "font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground";
const CHIP =
  "border border-foreground px-2 py-1 font-mono text-[0.68rem] uppercase tracking-wider";

/** One choice among a few, as pressed chips. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
  name,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  /** Each option's text. */
  name: (option: T) => string;
}) {
  return (
    <fieldset className="flex flex-wrap items-center gap-1">
      <legend className={cn(LABEL, "float-left mr-1")}>{label}</legend>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={cn(
            CHIP,
            value === option
              ? "bg-foreground text-background"
              : "bg-background hover:bg-foreground/10",
          )}
        >
          {name(option)}
        </button>
      ))}
    </fieldset>
  );
}

/** A small action in a block's controls. */
export function Action({
  label,
  onClick,
  children,
  className,
}: {
  label: string;
  onClick: () => void;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={children ? undefined : label}
      title={label}
      onClick={onClick}
      className={cn(
        CHIP,
        "inline-flex items-center gap-1 bg-background hover:bg-foreground/10 disabled:opacity-40",
        className,
      )}
    >
      {children}
    </button>
  );
}

/**
 * A project block in the editor, drawn as the reader shows it. Selected (or with focus inside), its controls float:
 * under a short block (a band, a quote), or over the top of a tall one, held under the project's bar as it scrolls.
 * They carry its name (the drag handle), its choices, and a way to take it out.
 */
export function BlockFrame({
  name,
  selected,
  onRemove,
  controls,
  children,
  attrs,
  className,
  toolbar = "sticky",
  onLeave,
}: {
  name: string;
  selected: boolean;
  onRemove: () => void;
  controls?: ReactNode;
  children: ReactNode;
  attrs?: Record<string, string>;
  className?: string;
  toolbar?: "below" | "sticky";
  /** Esc in the block's fields hands the cursor back to the text after it, which closes its controls. */
  onLeave?: () => void;
}) {
  const t = useTranslations("project.editor");
  const bar = (
    <div
      className={cn(
        "z-30",
        toolbar === "sticky"
          ? "sticky top-14 h-0 md:top-28"
          : "absolute inset-x-0 top-full",
      )}
    >
      <div className="absolute inset-x-2 top-2 hidden max-h-[60svh] flex-wrap items-center gap-x-4 gap-y-2 overflow-y-auto border border-foreground bg-background p-2 text-foreground shadow-[4px_4px_0_0_var(--foreground)] group-focus-within/block:flex group-data-selected/block:flex">
        <span
          data-drag-handle
          className={cn(LABEL, "cursor-grab text-foreground")}
        >
          {name}
        </span>
        {controls}
        <button
          type="button"
          aria-label={t("remove")}
          title={t("remove")}
          onClick={onRemove}
          className="ml-auto grid size-7 cursor-pointer place-items-center outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-foreground"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
    </div>
  );
  return (
    <NodeViewWrapper
      contentEditable={false}
      {...attrs}
      data-selected={selected || undefined}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key !== "Escape" || !onLeave) return;
        e.preventDefault();
        e.stopPropagation();
        onLeave();
      }}
      className={cn(
        "group/block not-prose relative my-10 scroll-mt-32 text-foreground outline-offset-4 hover:outline-1 hover:outline-foreground/40 hover:outline-dashed focus-within:outline-2 focus-within:outline-foreground focus-within:outline-solid data-selected:outline-2 data-selected:outline-foreground data-selected:outline-solid",
        className,
      )}
    >
      {toolbar === "sticky" && bar}
      {children}
      {toolbar === "below" && bar}
    </NodeViewWrapper>
  );
}

/** The cursor to the first text after a block (before it, at the very end), for its frame's Esc. */
export const leaveBlock =
  ({
    editor,
    getPos,
    node,
  }: Pick<NodeViewProps, "editor" | "getPos" | "node">) =>
  () => {
    const pos = getPos();
    if (typeof pos !== "number") return;
    editor
      .chain()
      .focus()
      .command(({ tr }) => {
        const $after = tr.doc.resolve(pos + node.nodeSize);
        const text =
          Selection.findFrom($after, 1, true) ??
          Selection.findFrom($after, -1, true);
        if (text) tr.setSelection(text);
        return true;
      })
      .run();
  };
