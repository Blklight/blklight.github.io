import { cacheLife } from "next/cache";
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
}: {
  code: string;
  language: string | null;
}) {
  const lines =
    language && language !== "diff" ? await highlighted(code, language) : null;
  return (
    <CodeFrame code={code} language={language}>
      <CodeLines code={code} language={language} highlighted={lines} />
    </CodeFrame>
  );
}
