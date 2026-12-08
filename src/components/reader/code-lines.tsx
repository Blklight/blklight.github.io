import type { ReactNode } from "react";
import { CodeBlockLine } from "@/components/ui/code-block";

/** A diff line's marker: the line variant paints it, so it leaves the text. */
function diffLine(line: string) {
  if (line.startsWith("+"))
    return { variant: "added", text: line.slice(1) } as const;
  if (line.startsWith("-"))
    return { variant: "removed", text: line.slice(1) } as const;
  return {
    variant: "default",
    text: line.startsWith(" ") ? line.slice(1) : line,
  } as const;
}

/**
 * A code block's lines, for the server (reader) and the client (dossier).
 * `highlighted` is one node per line, or null for plain text. A diff gets
 * added/removed lines instead of colors.
 */
export function CodeLines({
  code,
  language,
  highlighted,
}: {
  code: string;
  language: string | null;
  highlighted: ReactNode[] | null;
}) {
  const plain = code.replace(/\n$/, "").split("\n");

  if (language === "diff") {
    return plain.map((line, index) => {
      const { variant, text } = diffLine(line);
      return (
        <CodeBlockLine
          // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional and never reorder
          key={index}
          variant={variant}
          className={
            variant === "added"
              ? "bg-emerald-500/12 after:text-emerald-600 dark:after:text-emerald-400"
              : undefined
          }
        >
          {text}
        </CodeBlockLine>
      );
    });
  }

  return (highlighted ?? plain).map((line, index) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional and never reorder
    <CodeBlockLine key={index}>{line}</CodeBlockLine>
  ));
}
