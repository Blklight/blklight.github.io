import { renderDocumentContent } from "@/features/documents/document-read";
import type { Annotation, TextQuote } from "@/features/notes/types";
import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse, DocumentFull } from "@/types/api.types";

/*
 * A trail lives on the API's `books` for now (see "Livro × dossiê" in
 * docs/DOSSIE-PLANO.md). Every call to `/books` stays in this file, so a
 * later rename touches one place.
 */

interface Person {
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}

/** GET /api/v1/books/:username/:slug, the fields the dossier uses. */
export interface TrailBook {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  status: string;
  code: string | null;
  author: Person;
  sections: {
    id: string;
    title: string;
    color: string | null;
    position: number;
  }[];
  toc:
    | {
        chapterId: string;
        title: string;
        headings: { level: number; text: string; anchor: string }[];
      }[]
    | null;
  chapters: {
    id: string;
    position: number;
    introText: string | null;
    sectionId: string | null;
    document: {
      id: string;
      title: string;
      abstract: string | null;
      slug: string;
      typeName: string;
      publishedAt: string | null;
      author: Person;
    };
    progress?: { isRead: boolean; readAt: string | null };
  }[];
  progress?: { lastChapterId: string | null };
}

export const getTrail = (username: string, slug: string): Promise<TrailBook> =>
  apiClient
    .get<ApiResponse<TrailBook>>(
      `/api/v1/books/${encodeURIComponent(username)}/${encodeURIComponent(slug)}`,
    )
    .then(unwrap);

export const markChapterRead = (bookId: string, chapterId: string) =>
  apiClient
    .patch<ApiResponse<unknown>>(
      `/api/v1/books/${bookId}/progress/${chapterId}`,
    )
    .then(unwrap);

/** A document's body as HTML, for the reading view. */
export const getDocumentHtml = (username: string, slug: string) =>
  apiClient
    .get<ApiResponse<DocumentFull>>(
      `/api/v1/documents/${encodeURIComponent(username)}/${encodeURIComponent(slug)}`,
    )
    .then(unwrap)
    .then((doc) => renderDocumentContent(doc.content));

/** /api/v1/annotations as the API returns it. */
interface ApiAnnotation {
  id: string;
  bookId: string | null;
  documentId: string | null;
  sectionId: string | null;
  anchor: TextQuote | null;
  text: string;
  color: string | null;
  board: { x: number; y: number } | null;
  size: { w: number; h: number } | null;
  createdAt: string;
  updatedAt: string;
}

/** The API's note to the notes store's: the trail is the scope. */
export function fromApiAnnotation(a: ApiAnnotation): Annotation {
  return {
    id: a.id,
    scopeId: a.bookId ?? a.documentId ?? "",
    docId: a.documentId ?? undefined,
    sectionId: a.sectionId ?? undefined,
    anchor: a.anchor ?? undefined,
    text: a.text,
    color: a.color ?? undefined,
    board: a.board ?? undefined,
    size: a.size ?? undefined,
    createdAt: a.createdAt,
    updatedAt: a.updatedAt,
  };
}

/** What a set of notes belongs to: a trail, or a document read on its own. */
export type NoteScope = { bookId: string } | { documentId: string };

/**
 * The reader's notes in a scope. A document's own scope leaves out the notes
 * taken on it inside a trail: those belong to the trail.
 */
export const listNotes = (scope: NoteScope): Promise<Annotation[]> =>
  apiClient
    .get<ApiResponse<ApiAnnotation[]>>("/api/v1/annotations", { params: scope })
    .then(unwrap)
    .then((rows) =>
      rows
        .filter((a) => "bookId" in scope || a.bookId === null)
        .map(fromApiAnnotation),
    );

/** Creates a note in a scope and resolves with its server id. */
export const createNote = (scope: NoteScope, note: Annotation) =>
  apiClient
    .post<ApiResponse<ApiAnnotation>>("/api/v1/annotations", {
      bookId: "bookId" in scope ? scope.bookId : null,
      documentId:
        note.docId ?? ("documentId" in scope ? scope.documentId : null),
      sectionId: note.sectionId ?? null,
      anchor: note.anchor ?? null,
      text: note.text,
      color: note.color ?? null,
      board: note.board ?? null,
      size: note.size ?? null,
    })
    .then(unwrap)
    .then((a) => a.id);

/** A key sent as `undefined` means "clear it" (e.g. a note taken off its tab): it goes as null. */
export const toNotePatch = (patch: Partial<Annotation>) =>
  Object.fromEntries(Object.entries(patch).map(([k, v]) => [k, v ?? null]));

export const updateNote = (id: string, patch: Partial<Annotation>) =>
  apiClient
    .patch<ApiResponse<ApiAnnotation>>(
      `/api/v1/annotations/${id}`,
      toNotePatch(patch),
    )
    .then(unwrap);

export const deleteNote = (id: string) =>
  apiClient.delete<ApiResponse<null>>(`/api/v1/annotations/${id}`).then(unwrap);
