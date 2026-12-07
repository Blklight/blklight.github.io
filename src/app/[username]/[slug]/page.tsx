import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import {
  DocumentFooterRenderer,
  DocumentHeaderRenderer,
} from "@/components/document/letterhead-renderer";
import { getPaperProseStyle } from "@/components/document/paper-prose-style";
import {
  isSignatureVisible,
  SignatureBlock,
} from "@/components/document/signature-block";
import type { PaperStyle } from "@/components/document/types";
import { typeHex, typeKey } from "@/components/feed/cards/card-theme";
import { Navbar } from "@/components/navbar";
import { ArticleReader } from "@/components/notes/article-reader";
import { AuthorMore } from "@/components/reader/author-more";
import { ReaderActions } from "@/components/reader/reader-actions";
import {
  ReadingMeta,
  ReadingTopics,
} from "@/components/reader/reading-context";
import { TableOfContents } from "@/components/reader/table-of-contents";
import type { LetterheadTextContext } from "@/features/documents/design/letterhead-text";
import { PaperSurface } from "@/features/documents/design/paper-surface";
import type { SignatureContext } from "@/features/documents/design/signature";
import {
  contentWordCount,
  coverFilterCss,
  deriveReadDesign,
  documentHeadings,
  renderDocumentContent,
} from "@/features/documents/document-read";
import { getPublicDocument } from "@/features/documents/public-api.server";
import { readingMinutes } from "@/lib/reading-time";
import { cn } from "@/lib/utils";
import type { DocumentFull } from "@/types/api.types";

// params e dados são aguardados fora de <Suspense>; sem isto o build falha na validação do shell.
// O shell do layout já foi enviado, então notFound() responde 200 com noindex, não 404.
export const instant = false;

interface DocumentPageProps {
  params: Promise<{ username: string; slug: string }>;
}

function authorLabel(document: DocumentFull): string {
  return document.author.displayName || document.author.username;
}

export async function generateMetadata({
  params,
}: DocumentPageProps): Promise<Metadata> {
  const { username, slug } = await params;
  const document = await getPublicDocument(username, slug);
  const t = await getTranslations("meta");

  if (!document) {
    return { title: t("documentNotFound") };
  }

  const description =
    document.abstract ??
    t("documentDescription", { author: authorLabel(document) });

  return {
    title: document.title,
    description,
    openGraph: {
      title: document.title,
      description,
      type: "article",
      ...(document.coverImageUrl ? { images: [document.coverImageUrl] } : {}),
    },
  };
}

export default async function PublicDocumentPage({
  params,
}: DocumentPageProps) {
  const { username, slug } = await params;
  const document = await getPublicDocument(username, slug);

  if (!document) {
    notFound();
  }

  const design = deriveReadDesign(document);
  const { paperColors, fontClass } = design;
  const contentHtml = renderDocumentContent(document.content);
  const headings = documentHeadings(document.content);
  const proseStyle = getPaperProseStyle(paperColors);
  // Server render has no reader locale: the printed letterhead uses the default one.
  const tk = await getTranslations("kinds");
  const tReader = await getTranslations("reader");
  // Letterhead markers ({{publicador}} etc.): private orgs already come null.
  const letterheadContext: LetterheadTextContext = {
    author: document.author,
    organization: document.organization,
    typeLabel: tk(`${typeKey(document.typeName)}.label`),
  };
  const signatureContext: SignatureContext = {
    ...letterheadContext,
    authorship: document.authorship,
    publishedAt: document.publishedAt,
  };
  const showSignature = isSignatureVisible(signatureContext);
  const paperStyle = document.style?.paperStyle as
    | PaperStyle
    | null
    | undefined;

  return (
    <>
      <Navbar />
      <div className="reader-desk min-h-screen py-12">
        <ArticleReader
          documentId={document.id}
          color={typeHex(document.typeName)}
          header={<TableOfContents headings={headings} variant="inline" />}
          aside={
            <TableOfContents
              headings={headings}
              variant="aside"
              minutes={readingMinutes(contentWordCount(document.content))}
            />
          }
          actions={
            <ReaderActions
              documentId={document.id}
              title={document.title}
              likes={document.likes}
            />
          }
          after={
            <>
              <div className="mt-8 flex flex-col items-start gap-3">
                <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  {tReader("likedIt")}
                </p>
                <ReaderActions
                  documentId={document.id}
                  title={document.title}
                  likes={document.likes}
                />
              </div>
              <AuthorMore
                author={document.author}
                currentSlug={document.slug}
              />
            </>
          }
        >
          {/* Paper — mirrors the editor's document container */}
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

            <ReadingMeta document={document} paper={paperColors} />

            <h1
              className={cn(
                "w-full text-3xl md:text-4xl font-bold tracking-tight mb-3",
                fontClass,
              )}
              style={{ color: paperColors?.text || undefined }}
            >
              {document.title}
            </h1>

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
                <div
                  className="relative overflow-hidden"
                  style={{
                    borderRadius: design.cover.borderRadius,
                    height: design.cover.height,
                  }}
                >
                  {/* biome-ignore lint/performance/noImgElement: coverImageUrl can come from an arbitrary API host; next/image would require a domain allowlist */}
                  <img
                    src={design.coverImage}
                    alt=""
                    className="w-full h-full object-cover"
                    style={{
                      objectPosition: design.cover.position,
                      filter: coverFilterCss(design.cover),
                    }}
                  />
                </div>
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

            <div
              lang="pt-BR"
              className={cn("doc-prose", fontClass)}
              style={proseStyle}
              // biome-ignore lint/security/noDangerouslySetInnerHtml: contentHtml is produced server-side by generateHTML from the document's own TipTap JSON via TipTap's schema-based serializer (not raw user HTML); standard rich-text render path.
              dangerouslySetInnerHTML={{ __html: contentHtml }}
            />

            <ReadingTopics document={document} paper={paperColors} />

            {showSignature && (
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
        </ArticleReader>
      </div>
    </>
  );
}
