"use client";

import { PollBlock } from "@/components/polls/poll-block";
import { PracticeBlock } from "@/components/tutorial/practice-entry";
import type { CodeBlockOptions } from "@/features/documents/code-block-node";
import type { DocumentPart } from "@/features/documents/document-read";
import { useHighlightedCode } from "@/hooks/use-highlighted-code";
import { CodeFrame } from "./code-frame";
import { CodeLines } from "./code-lines";

/** A code block highlighted in the browser, for views that load the document on the client. */
export function ClientCode({
  code,
  language,
  options,
}: {
  code: string;
  language: string | null;
  options: CodeBlockOptions;
}) {
  const lines = useHighlightedCode(code, language ?? "");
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

/** The document's parts on the client: HTML runs as they are, code blocks highlighted here. */
export function ClientDocumentParts({ parts }: { parts: DocumentPart[] }) {
  return parts.map((part, index) =>
    part.kind === "signature" ? null : part.kind === "exercises" ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: parts are positional and never reorder
      <PracticeBlock key={index} exerciseId={part.exerciseId} />
    ) : part.kind === "poll" ? (
      <PollBlock key={part.poll.id} poll={part.poll} />
    ) : part.kind === "code" ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: parts are positional and never reorder
      <ClientCode key={index} {...part} />
    ) : (
      <div
        // biome-ignore lint/suspicious/noArrayIndexKey: parts are positional and never reorder
        key={index}
        className="contents"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: produced by generateHTML from the document's TipTap JSON (schema-based serializer), same path as renderDocumentContent.
        dangerouslySetInnerHTML={{ __html: part.html }}
      />
    ),
  );
}
