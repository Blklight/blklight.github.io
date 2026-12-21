"use client";

import { NodeViewWrapper } from "@tiptap/react";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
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
 * A project block in the editor: what it shows, its controls under a ruled edge, and a way to take it out. Dragged by
 * its top edge.
 */
export function BlockFrame({
  name,
  selected,
  onRemove,
  controls,
  children,
  attrs,
}: {
  name: string;
  selected: boolean;
  onRemove: () => void;
  controls?: ReactNode;
  children: ReactNode;
  attrs?: Record<string, string>;
}) {
  const t = useTranslations("project.editor");
  return (
    <NodeViewWrapper
      contentEditable={false}
      {...attrs}
      className={cn(
        "not-prose my-8 border border-foreground bg-background text-foreground",
        selected && "outline-2 outline-offset-4 outline-foreground",
      )}
    >
      <div
        data-drag-handle
        className="flex cursor-grab items-center justify-between border-foreground border-b bg-foreground/5 py-0.5 pl-2"
      >
        <span className={LABEL}>{name}</span>
        <button
          type="button"
          aria-label={t("remove")}
          title={t("remove")}
          onClick={onRemove}
          className="grid size-7 cursor-pointer place-items-center outline-none hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-foreground"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
      {children}
      {controls && (
        <div className="space-y-2 border-foreground border-t p-2">
          {controls}
        </div>
      )}
    </NodeViewWrapper>
  );
}
