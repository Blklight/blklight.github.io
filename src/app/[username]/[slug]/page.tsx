import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AppFooter } from "@/components/app-footer";
import { DocumentPaper } from "@/components/document/document-paper";
import { getPaperProseStyle } from "@/components/document/paper-prose-style";
import { typeHex, typeKey } from "@/components/feed/cards/card-theme";
import { Navbar } from "@/components/navbar";
import { ArticleReader } from "@/components/notes/article-reader";
import { PollScope } from "@/components/polls/poll-block";
import { ProjectReader } from "@/components/project/project-reader";
import { AuthorMore } from "@/components/reader/author-more";
import { DocumentBody } from "@/components/reader/document-body";
import { ReaderActions } from "@/components/reader/reader-actions";
import {
  ReadingMeta,
  ReadingTopics,
} from "@/components/reader/reading-context";
import { TableOfContents } from "@/components/reader/table-of-contents";
import { PracticeEnd } from "@/components/tutorial/practice-entry";
import { TutorialDocument } from "@/components/tutorial/tutorial-document";
import {
  contentWordCount,
  deriveReadDesign,
  documentHeadings,
  documentParts,
} from "@/features/documents/document-read";
import { getPublicDocument } from "@/features/documents/public-api.server";
import { blocksInContent } from "@/features/tutorial/blocks";
import { tutorialOutline } from "@/features/tutorial/outline";
import { readingMinutes } from "@/lib/reading-time";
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
  const headings =
    document.typeName === "tutorial"
      ? tutorialOutline(
          document.content,
          document.exercises,
          document.isAssessment,
        )
      : documentHeadings(document.content);
  const proseStyle = getPaperProseStyle(paperColors);
  // Server render has no reader locale: the printed letterhead uses the default one.
  const tk = await getTranslations("kinds");
  const tReader = await getTranslations("reader");

  const reader = {
    documentId: document.id,
    source: {
      username: document.author.username,
      slug: document.slug,
      title: document.title,
    },
    color: typeHex(document.typeName),
    header: <TableOfContents headings={headings} variant="inline" />,
    aside: (
      <TableOfContents
        headings={headings}
        variant="aside"
        minutes={readingMinutes(contentWordCount(document.content))}
      />
    ),
    actions: (
      <ReaderActions
        documentId={document.id}
        title={document.title}
        likes={document.likes}
      />
    ),
    after: (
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
        <AuthorMore author={document.author} currentSlug={document.slug} />
      </>
    ),
  };
  const parts = documentParts(document.content);
  const paper = (
    <DocumentPaper
      document={document}
      design={design}
      typeLabel={tk(`${typeKey(document.typeName)}.label`)}
      meta={<ReadingMeta document={document} paper={paperColors} />}
      topics={
        <>
          <PracticeEnd />
          <ReadingTopics document={document} paper={paperColors} />
        </>
      }
    >
      <DocumentBody parts={parts} className={fontClass} style={proseStyle} />
    </DocumentPaper>
  );

  if (document.typeName === "project")
    return (
      <>
        <Navbar />
        <ProjectReader
          document={document}
          fontClass={fontClass}
          after={reader.after}
        />
        <AppFooter />
      </>
    );

  return (
    <>
      <Navbar />
      <div className="min-h-screen py-12">
        {document.typeName === "tutorial" ? (
          <TutorialDocument
            {...reader}
            path={`/${username}/${slug}`}
            exercises={document.exercises}
            isAssessment={document.isAssessment}
            blocks={blocksInContent(document.content)}
          >
            {paper}
          </TutorialDocument>
        ) : (
          <ArticleReader {...reader}>
            <PollScope documentId={document.id} path={`/${username}/${slug}`}>
              {paper}
            </PollScope>
          </ArticleReader>
        )}
      </div>
      <AppFooter />
    </>
  );
}
