import type { DocumentPart } from "@/features/documents/document-read";
import { cn } from "@/lib/utils";
import { DocumentCode } from "./document-code";

/** The document's parts: HTML runs as they are, code blocks as highlighted components. */
export function DocumentParts({ parts }: { parts: DocumentPart[] }) {
  return parts.map((part, index) =>
    part.kind === "code" ? (
      // biome-ignore lint/suspicious/noArrayIndexKey: parts are positional and never reorder
      <DocumentCode key={index} {...part} />
    ) : (
      <div
        // biome-ignore lint/suspicious/noArrayIndexKey: parts are positional and never reorder
        key={index}
        className="contents"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: produced server-side by generateHTML from the document's TipTap JSON (schema-based serializer), same path as renderDocumentContent.
        dangerouslySetInnerHTML={{ __html: part.html }}
      />
    ),
  );
}

/**
 * The document's text in the reader. The HTML runs are `display: contents`,
 * so .doc-prose spacing and the indent rules see one flow.
 */
export function DocumentBody({
  parts,
  className,
  style,
}: {
  parts: DocumentPart[];
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div lang="pt-BR" className={cn("doc-prose", className)} style={style}>
      <DocumentParts parts={parts} />
    </div>
  );
}
