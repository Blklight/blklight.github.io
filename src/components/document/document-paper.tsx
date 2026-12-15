import type { ReactNode } from "react";
import { CoverImage } from "@/components/document/cover-image";
import {
  DocumentFooterRenderer,
  DocumentHeaderRenderer,
} from "@/components/document/letterhead-renderer";
import {
  isSignatureVisible,
  SignatureBlock,
} from "@/components/document/signature-block";
import type { PaperStyle } from "@/components/document/types";
import type { LetterheadTextContext } from "@/features/documents/design/letterhead-text";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import type { SignatureContext } from "@/features/documents/design/signature";
import type { deriveReadDesign } from "@/features/documents/document-read";
import { cn } from "@/lib/utils";
import type { DocumentFull } from "@/types/api.types";

/**
 * A published document on its own paper, with everything its author designed: letterhead, cover, signature and
 * footer. Mirrors the editor's document container. Shared by the reading page and the notebook's side reader.
 * No "use client": usable from Server Components.
 */
export function DocumentPaper({
  document,
  design,
  typeLabel,
  titleAs: Title = "h1",
  meta,
  topics,
  children,
}: {
  document: DocumentFull;
  design: ReturnType<typeof deriveReadDesign>;
  /** The type's name, for the letterhead's markers. */
  typeLabel: string;
  titleAs?: "h1" | "h2";
  /** Over the title. */
  meta?: ReactNode;
  /** Under the text. */
  topics?: ReactNode;
  /** The text. */
  children: ReactNode;
}) {
  const { paperColors, fontClass } = design;
  // Letterhead markers ({{publicador}} etc.): private orgs already come null.
  const letterheadContext: LetterheadTextContext = {
    author: document.author,
    organization: document.organization,
    typeLabel,
  };
  const signatureContext: SignatureContext = {
    ...letterheadContext,
    authorship: document.authorship,
    publishedAt: document.publishedAt,
  };
  const paperStyle = document.style?.paperStyle as
    | PaperStyle
    | null
    | undefined;

  return (
    <PaperSurface
      as="article"
      paperColors={paperColors}
      paperTexture={design.paperTexture}
      textureStyle={design.textureStyle}
      grains={paperStyle?.grains}
      grainSettings={paperStyle?.grainSettings}
      className="bg-background shadow-xl"
      contentClassName="md:p-10 p-8"
    >
      {design.header.enabled && (
        <DocumentHeaderRenderer
          header={design.header}
          className="mb-4"
          textContext={letterheadContext}
        />
      )}

      {meta}

      <Title
        data-doc-title
        className={cn(
          "w-full text-3xl md:text-4xl font-bold tracking-tight mb-3",
          fontClass,
        )}
        style={{ color: paperColors?.text || undefined }}
      >
        {document.title}
      </Title>

      {document.abstract && (
        <p
          className={cn("text-xl mb-6", fontClass)}
          style={{ color: paperColors?.muted || undefined }}
        >
          {document.abstract}
        </p>
      )}

      {design.coverImage && (
        <div className="mb-6">
          <CoverImage src={design.coverImage} cover={design.cover} />
        </div>
      )}

      <div
        className="h-px flex-1 mb-6"
        style={{
          backgroundColor: paperColors
            ? `${paperColors.text}33`
            : "hsl(var(--foreground) / 0.2)",
        }}
      />

      {children}

      {topics}

      {isSignatureVisible(signatureContext) && (
        <div className="mt-12">
          <SignatureBlock
            context={signatureContext}
            color={paperColors?.text}
            background={paperColors?.bg}
          />
        </div>
      )}

      {design.footer.enabled && (
        <DocumentFooterRenderer
          footer={design.footer}
          className="mt-4"
          textContext={letterheadContext}
        />
      )}
    </PaperSurface>
  );
}
