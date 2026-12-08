import { cacheLife } from "next/cache";
import { getTranslations } from "next-intl/server";
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block";
import { highlightCode } from "@/lib/highlighter";

/** Shiki reads the clock while tokenizing; the output is pure, so it is cached. */
async function highlighted(code: string, language: string) {
  "use cache";
  cacheLife("max");
  return highlightCode(code, language);
}

/**
 * A code block from the document, highlighted on the server (Shiki), so only
 * the copy button ships to the reader. Unknown languages render as plain text.
 */
export async function DocumentCode({
  code,
  language,
}: {
  code: string;
  language: string | null;
}) {
  const t = await getTranslations("code");
  const lines = (language && (await highlighted(code, language))) || null;
  const plain = code.replace(/\n$/, "").split("\n");

  return (
    <CodeBlock className="my-[1.25em] rounded-none border-current/20 bg-current/[0.04] text-[0.8em] dark:bg-current/[0.04]">
      <CodeBlockHeader className="border-b border-current/15 pb-2 font-mono text-[0.7rem] uppercase tracking-wider">
        <CodeBlockTitle className="font-mono text-[0.7rem] font-normal text-current/60">
          {language ?? t("plain")}
        </CodeBlockTitle>
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} aria-label={t("copy")} />
        </CodeBlockActions>
      </CodeBlockHeader>
      <CodeBlockContent
        lineNumbers
        className="m-0 bg-transparent p-4 text-[1em]"
      >
        {(lines ?? plain).map((line, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: lines are positional and never reorder
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  );
}
