import { cacheLife } from "next/cache";
import type { CodeBlockOptions } from "@/features/documents/code-block-node";
import { highlightCode } from "@/lib/highlighter";
import { CodeFrame } from "./code-frame";
import { CodeLines } from "./code-lines";

/** Shiki reads the clock while tokenizing; the output is pure, so it is cached. */
async function highlighted(code: string, language: string) {
  "use cache";
  cacheLife("max");
  return highlightCode(code, language);
}

/**
 * A code block from the document, highlighted on the server (Shiki), so only
 * the frame's buttons ship to the reader. Unknown languages render as plain text.
 */
export async function DocumentCode({
  code,
  language,
  options,
}: {
  code: string;
  language: string | null;
  options: CodeBlockOptions;
}) {
  const lines =
    language && language !== "diff" ? await highlighted(code, language) : null;
  return (
    <CodeFrame code={code} language={language} options={options}>
      <CodeLines
        code={code}
        language={language}
        highlighted={lines}
        highlight={options.highlight}
        start={options.start ?? 1}
      />
    </CodeFrame>
  );
}
