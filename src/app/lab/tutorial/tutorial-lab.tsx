"use client";

import { type ReactNode, useState } from "react";
import { DocumentPaper } from "@/components/document/document-paper";
import { getPaperProseStyle } from "@/components/document/paper-prose-style";
import { Navbar } from "@/components/navbar";
import { ArticleReader } from "@/components/notes/article-reader";
import { ClientDocumentParts } from "@/components/reader/client-code";
import { ReadingMeta } from "@/components/reader/reading-context";
import { TableOfContents } from "@/components/reader/table-of-contents";
import { ExercisesAuthorPanel } from "@/components/tutorial/exercises-author-panel";
import { PracticeEnd } from "@/components/tutorial/practice-entry";
import { TutorialReader } from "@/components/tutorial/tutorial-reader";
import { Button } from "@/components/ui/button";
import { deriveReadDesign, documentParts } from "@/features/documents/document-read";
import { blocksInContent } from "@/features/tutorial/blocks";
import { tutorialOutline } from "@/features/tutorial/outline";
import type { AuthorExercise, SubmitAnswerRequest } from "@/types/api/exercises";
import { EXERCISES, TUTORIAL } from "./fixtures";

// Lab only: the real components over fixed data. Nothing is sent to the API.

const MODES = [
  { id: "reader", label: "Leitor" },
  { id: "visitor", label: "Visitante" },
  { id: "author", label: "Autor" },
] as const;

const noop = () => {};
const wait = () => new Promise((resolve) => setTimeout(resolve, 400));

function Paper() {
  const design = deriveReadDesign(TUTORIAL);
  return (
    <DocumentPaper
      document={TUTORIAL}
      design={design}
      typeLabel="Tutorial"
      meta={<ReadingMeta document={TUTORIAL} paper={design.paperColors} />}
      topics={<PracticeEnd />}
    >
      <div lang="pt-BR" className={`${design.fontClass} doc-prose`} style={getPaperProseStyle(design.paperColors)}>
        <ClientDocumentParts parts={documentParts(TUTORIAL.content)} />
      </div>
    </DocumentPaper>
  );
}

export function TutorialLab() {
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("reader");
  const [exercises, setExercises] = useState<AuthorExercise[]>(EXERCISES);
  const [authoring, setAuthoring] = useState(true);
  const [blocks, setBlocks] = useState(() => blocksInContent(TUTORIAL.content));
  const headings = tutorialOutline(TUTORIAL.content, exercises);

  const submit = async (id: string, answer: SubmitAnswerRequest) => {
    await wait();
    const exercise = exercises.find((e) => e.id === id);
    const correct =
      answer.type === "practice" || (exercise?.type === "quiz" && exercise.data.correctIndex === answer.answerIndex);
    if (correct) setExercises((list) => list.map((e) => (e.id === id ? { ...e, solved: true } : e)));
    return {
      isCorrect: correct,
      explanation:
        answer.type === "quiz" && exercise?.type === "quiz" ? exercise.data.explanations[answer.answerIndex] : null,
    };
  };

  const common = {
    documentId: TUTORIAL.id,
    header: <TableOfContents headings={headings} variant="inline" />,
    aside: <TableOfContents headings={headings} variant="aside" minutes={4} />,
  };
  let body: ReactNode;
  if (mode === "author")
    body = (
      <ArticleReader
        {...common}
        actions={<Button onClick={() => setAuthoring(true)}>Exercícios</Button>}
        side={
          authoring && (
            <ExercisesAuthorPanel
              exercises={exercises}
              onClose={() => setAuthoring(false)}
              blocks={blocks}
              onPlace={noop}
              onUnplace={(key) => setBlocks((list) => list.filter((b) => b.key !== key))}
              onRename={(key, title) => setBlocks((list) => list.map((b) => (b.key === key ? { ...b, title } : b)))}
              onOrder={(key, ids) => setBlocks((list) => list.map((b) => (b.key === key ? { ...b, ids } : b)))}
              onMoveTo={noop}
              onDirty={noop}
              onCreate={async (input) => {
                await wait();
                setExercises((list) => [...list, { ...input, id: crypto.randomUUID() }]);
              }}
              onUpdate={async (id, input) => {
                await wait();
                setExercises((list) => list.map((e) => (e.id === id ? { ...input, id } : e)));
              }}
              onDelete={async (id) => setExercises((list) => list.filter((e) => e.id !== id))}
              onReorder={async (ids) =>
                setExercises((list) => ids.flatMap((id) => list.filter((e) => e.id === id)))
              }
            />
          )
        }
      >
        <Paper />
      </ArticleReader>
    );
  else if (exercises.length > 0)
    body = (
      <TutorialReader
        key={mode}
        {...common}
        exercises={exercises}
        blocks={blocks}
        onSubmit={submit}
        onClear={async (id) => {
          await wait();
          setExercises((list) => list.map((e) => (e.id === id ? { ...e, solved: false } : e)));
        }}
        signInHref={mode === "visitor" ? "/auth" : undefined}
      >
        <Paper />
      </TutorialReader>
    );
  else
    body = (
      <ArticleReader {...common}>
        <Paper />
      </ArticleReader>
    );

  return (
    <>
      <Navbar />
      <div className="reader-desk min-h-screen py-12">
        <fieldset className="fixed bottom-4 left-20 z-[100] flex gap-2">
          <legend className="sr-only">Ver como</legend>
          {MODES.map(({ id, label }) => (
            <Button key={id} size="sm" variant={mode === id ? "default" : "outline"} aria-pressed={mode === id} onClick={() => setMode(id)}>
              {label}
            </Button>
          ))}
        </fieldset>
        {body}
      </div>
    </>
  );
}
