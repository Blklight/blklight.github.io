import { cacheLife } from "next/cache";
import { CodeBlockLine } from "@/components/ui/code-block";
import { highlightCode } from "@/lib/highlighter";
import { CodeFrame } from "./code-frame";

/** Shiki reads the clock while tokenizing; the output is pure, so it is cached. */
async function highlighted(code: string, language: string) {
  "use cache";
  cacheLife("max");
  return highlightCode(code, language);
}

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
 * A code block from the document, highlighted on the server (Shiki), so only
 * the frame's buttons ship to the reader. Unknown languages render as plain
 * text; a diff gets added/removed lines.
 */
export async function DocumentCode({
  code,
  language,
}: {
  code: string;
  language: string | null;
}) {
  const plain = code.replace(/\n$/, "").split("\n");

  if (language === "diff") {
    return (
      <CodeFrame code={code} language={language}>
        {plain.map((line, index) => {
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
        })}
      </CodeFrame>
    );
  }

  const lines = (language && (await highlighted(code, language))) || plain;
  return (
    <CodeFrame code={code} language={language}>
      {lines.map((line, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional and never reorder
        <CodeBlockLine key={index}>{line}</CodeBlockLine>
      ))}
    </CodeFrame>
  );
}
