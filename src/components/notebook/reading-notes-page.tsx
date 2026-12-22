"use client";

import { ArrowLeft, ArrowUpRight, NotebookPen, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { toast } from "sonner";
import { Navbar } from "@/components/navbar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useAddSource,
  useCreatePage,
  useNotebookTree,
  useReading,
} from "@/features/notebook/queries";
import type {
  DocumentRef,
  ReadingGroup,
  ReadingNote,
} from "@/features/notebook/types";
import { cn } from "@/lib/utils";
import { flatten } from "./send-to-notebook";
import { TypeChip } from "./type-chip";

const LABEL = "font-mono text-xs uppercase tracking-widest";
/** Paper of a note that has no color of its own, as on the notes board. */
const NEUTRAL = "oklch(0.94 0.012 85)";

/** Files the passage, and the comment as a note under it, on the page chosen. */
function FileNote({ note, doc }: { note: ReadingNote; doc: DocumentRef }) {
  const t = useTranslations("notebook.send");
  const tr = useTranslations("notebook.reading");
  const router = useRouter();
  const tree = useNotebookTree();
  const add = useAddSource();
  const create = useCreatePage();
  const { anchor } = note;
  if (!anchor) return null;

  const send = async (pick: () => Promise<{ id: string; title: string }>) => {
    try {
      const page = await pick();
      await add.mutateAsync({
        pageId: page.id,
        username: doc.username,
        slug: doc.slug,
        // The notebook keeps a shorter context than a note may have.
        quote: {
          exact: anchor.exact,
          prefix: anchor.prefix.slice(-64),
          suffix: anchor.suffix.slice(0, 64),
        },
        comment: note.text.trim() || undefined,
      });
      toast.success(t("sent", { page: page.title }), {
        action: {
          label: t("open"),
          onClick: () => router.push(`/notebook/${page.id}`),
        },
      });
    } catch {
      toast.error(t("error"));
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={add.isPending || create.isPending}
        className={cn(
          LABEL,
          "-mr-1.5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-xs px-1.5 py-1 font-bold tracking-wide hover:bg-dark/10 focus-visible:outline-2 focus-visible:outline-dark disabled:opacity-50",
        )}
      >
        <NotebookPen aria-hidden className="size-3.5" />
        {tr("file")}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-80 w-64 rounded-xs">
        {flatten(tree.data ?? []).map(({ page, depth }) => (
          <DropdownMenuItem
            key={page.id}
            onClick={() => void send(async () => page)}
            style={{ paddingLeft: `${0.5 + depth}rem` }}
          >
            <span className="truncate">{page.title}</span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() =>
            void send(() =>
              create.mutateAsync({ title: doc.title, parentId: null }),
            )
          }
        >
          <Plus /> {t("newPage")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NoteCard({
  note,
  doc,
}: {
  note: ReadingNote;
  doc: DocumentRef | null;
}) {
  const format = useFormatter();
  return (
    <li
      className="background-texture flex flex-col gap-3 p-4 text-dark shadow-[2px_4px_10px_rgb(0_0_0/0.18)]"
      style={{ backgroundColor: note.color ?? NEUTRAL }}
    >
      {note.anchor && (
        <blockquote className="border-l-2 border-dark/40 pl-3 font-serif text-lg leading-snug">
          “{note.anchor.exact.trim()}”
        </blockquote>
      )}
      {note.text.trim() && (
        <p className="whitespace-pre-line text-sm leading-relaxed">
          {note.text}
        </p>
      )}
      <div className="mt-auto flex items-center justify-between gap-2">
        <time dateTime={note.createdAt} className={LABEL}>
          {format.dateTime(new Date(note.createdAt), { dateStyle: "short" })}
        </time>
        {doc && <FileNote note={note} doc={doc} />}
      </div>
    </li>
  );
}

function DocumentNotes({ group }: { group: ReadingGroup }) {
  const t = useTranslations("notebook.reading");
  const { document: doc, notes } = group;
  return (
    <section className="border-t-2 border-foreground pt-4 lg:grid lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-8">
      <header className="mb-4 flex flex-col items-start gap-2 lg:mb-0">
        {doc ? (
          <>
            <TypeChip typeName={doc.typeName} />
            <h2 className="font-serif text-2xl leading-tight">
              <Link
                href={`/${doc.username}/${doc.slug}`}
                className="group hover:underline hover:underline-offset-4"
              >
                {doc.title}
                <ArrowUpRight
                  aria-hidden
                  className="ml-1 inline size-4 opacity-50 group-hover:opacity-100"
                />
              </Link>
            </h2>
            <p className="text-sm text-muted-foreground">{doc.author}</p>
          </>
        ) : (
          <h2 className="font-serif text-2xl leading-tight text-muted-foreground">
            {t("unavailable")}
          </h2>
        )}
        <p className={cn(LABEL, "text-muted-foreground")}>
          {t("notes", { count: notes.length })}
        </p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {notes.map((note) => (
          <NoteCard key={note.id} note={note} doc={doc} />
        ))}
      </ul>
    </section>
  );
}

/** Everything the reader marked or commented on the platform, by document, ready to be filed on a page. */
export function ReadingNotesPage() {
  const t = useTranslations("notebook.reading");
  const { data: groups, isError, refetch } = useReading();
  return (
    <>
      <Navbar />
      <main className="w-full px-4 py-6 md:px-16">
        <header className="pb-6">
          <Link
            href="/notebook"
            className={cn(
              LABEL,
              "touch-target inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground",
            )}
          >
            <ArrowLeft className="size-3.5" />
            {t("back")}
          </Link>
          <h1 className="mt-2 font-serif text-4xl leading-none">
            {t("title")}
          </h1>
        </header>
        {isError ? (
          <button
            type="button"
            onClick={() => refetch()}
            className={cn(LABEL, "underline underline-offset-4")}
          >
            {t("error")}
          </button>
        ) : !groups ? (
          <p className={cn(LABEL, "text-muted-foreground")}>{t("loading")}</p>
        ) : groups.length === 0 ? (
          <p className="max-w-md text-sm text-muted-foreground">{t("empty")}</p>
        ) : (
          <div className="flex flex-col gap-10">
            {groups.map((group) => (
              <DocumentNotes key={group.documentId} group={group} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
