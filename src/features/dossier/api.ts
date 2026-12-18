import { renderDocumentContent } from "@/features/documents/document-read";
import type { Annotation, TextQuote } from "@/features/notes/types";
import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse, DocumentFull } from "@/types/api.types";
import type { TrailStamp } from "./types";

/** Every call to `/trails` and `/annotations` stays in this file. */

interface Person {
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}

/** GET /api/v1/trails/:username/:slug (and /:id for the author), the fields the dossier uses. */
export interface TrailFull {
  id: string;
  title: string;
  description: string | null;
  slug: string;
  status: string;
  code: string | null;
  author: Person;
  category?: { id: string; name: string; slug: string } | null;
  sections: {
    id: string;
    title: string;
    color: string | null;
    position: number;
  }[];
  items: {
    id: string;
    position: number;
    introText: string | null;
    sectionId: string | null;
    /** The author's sticker on the sheet. */
    stamp?: TrailStamp | null;
    document: {
      id: string;
      /** Only for the author; a reader gets published documents alone. */
      status?: string;
      title: string;
      abstract: string | null;
      slug: string;
      typeName: string;
      publishedAt: string | null;
      author: Person;
      headings: { level: number; text: string; anchor: string }[];
    };
    progress?: { isRead: boolean; readAt: string | null };
  }[];
  progress?: { lastItemId: string | null };
}

const trails = "/api/v1/trails";

export const getTrail = (username: string, slug: string): Promise<TrailFull> =>
  apiClient
    .get<ApiResponse<TrailFull>>(
      `${trails}/${encodeURIComponent(username)}/${encodeURIComponent(slug)}`,
    )
    .then(unwrap);

/* Routes that answer `data: null` on success are awaited without `unwrap`, which rejects empty data. */

export const markItemRead = (trailId: string, itemId: string) =>
  apiClient
    .patch<ApiResponse<unknown>>(`${trails}/${trailId}/progress/${itemId}`)
    .then(() => undefined);

/** A document as published, with its author's design, for the dossier's reading view. */
export const getTrailDocument = (username: string, slug: string) =>
  apiClient
    .get<ApiResponse<DocumentFull>>(
      `/api/v1/documents/${encodeURIComponent(username)}/${encodeURIComponent(slug)}`,
    )
    .then(unwrap);

/** A document's body as HTML (the book reader pages it). */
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
  trailId: string | null;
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
    scopeId: a.trailId ?? a.documentId ?? "",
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
export type NoteScope = { trailId: string } | { documentId: string };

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
        .filter((a) => "trailId" in scope || a.trailId === null)
        .map(fromApiAnnotation),
    );

/** Creates a note in a scope and resolves with its server id. */
export const createNote = (scope: NoteScope, note: Annotation) =>
  apiClient
    .post<ApiResponse<ApiAnnotation>>("/api/v1/annotations", {
      trailId: "trailId" in scope ? scope.trailId : null,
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
  apiClient
    .delete<ApiResponse<null>>(`/api/v1/annotations/${id}`)
    .then(() => undefined);

/* Authoring: the author's own trails. */

export interface MyTrail {
  id: string;
  title: string;
  slug: string;
  status: string;
  code: string | null;
  itemCount: number;
  updatedAt: string;
}

export interface TrailFields {
  title?: string;
  description?: string | null;
  code?: string | null;
  categoryId?: string | null;
}

export const listMyTrails = (): Promise<MyTrail[]> =>
  apiClient.get<ApiResponse<MyTrail[]>>(`${trails}/me`).then(unwrap);

/** The author's own trail, draft or published. */
export const getOwnTrail = (id: string): Promise<TrailFull> =>
  apiClient.get<ApiResponse<TrailFull>>(`${trails}/${id}`).then(unwrap);

export const createTrail = (fields: TrailFields & { title: string }) =>
  apiClient.post<ApiResponse<{ id: string }>>(trails, fields).then(unwrap);

export const updateTrail = (id: string, fields: TrailFields) =>
  apiClient.patch<ApiResponse<unknown>>(`${trails}/${id}`, fields).then(unwrap);

export const publishTrail = (id: string) =>
  apiClient.patch<ApiResponse<unknown>>(`${trails}/${id}/publish`).then(unwrap);

/** Back to draft; readers' progress and notes stay. */
export const unpublishTrail = (id: string) =>
  apiClient
    .patch<ApiResponse<unknown>>(`${trails}/${id}/unpublish`)
    .then(unwrap);

export const deleteTrail = (id: string) =>
  apiClient.delete<ApiResponse<null>>(`${trails}/${id}`).then(() => undefined);

export const addTrailDocument = (
  id: string,
  documentId: string,
  sectionId: string | null,
) =>
  apiClient
    .post<ApiResponse<{ id: string }>>(`${trails}/${id}/items`, {
      documentId,
      sectionId,
    })
    .then(unwrap);

export const updateTrailItem = (
  id: string,
  itemId: string,
  fields: {
    introText?: string | null;
    sectionId?: string | null;
    stamp?: TrailStamp | null;
  },
) =>
  apiClient
    .patch<ApiResponse<unknown>>(`${trails}/${id}/items/${itemId}`, fields)
    .then(unwrap);

export const removeTrailItem = (id: string, itemId: string) =>
  apiClient
    .delete<ApiResponse<unknown>>(`${trails}/${id}/items/${itemId}`)
    .then(() => undefined);

/** The full reading order, every item once. */
export const reorderTrail = (id: string, order: string[]) =>
  apiClient
    .patch<ApiResponse<unknown>>(`${trails}/${id}/items/reorder`, {
      items: order,
    })
    .then(() => undefined);

export const createTrailSection = (
  id: string,
  fields: { title: string; color: string | null },
) =>
  apiClient
    .post<ApiResponse<{ id: string }>>(`${trails}/${id}/sections`, fields)
    .then(unwrap);

export const updateTrailSection = (
  id: string,
  sectionId: string,
  fields: { title?: string; color?: string | null; position?: number },
) =>
  apiClient
    .patch<ApiResponse<unknown>>(
      `${trails}/${id}/sections/${sectionId}`,
      fields,
    )
    .then(unwrap);

export const deleteTrailSection = (id: string, sectionId: string) =>
  apiClient
    .delete<ApiResponse<unknown>>(`${trails}/${id}/sections/${sectionId}`)
    .then(() => undefined);

/** GET /api/v1/trails?author=: an author's published trails, for their shelf. */
export interface Shelf {
  author: Person;
  trails: {
    id: string;
    title: string;
    description: string | null;
    slug: string;
    code: string | null;
    itemCount: number;
    colors: string[];
    sections: { title: string; color: string | null }[];
    /** Only for a signed-in reader who has started the trail. */
    progress?: { read: number; lastSlug: string | null };
  }[];
}

export const getShelf = (username: string): Promise<Shelf> =>
  apiClient
    .get<ApiResponse<Shelf>>(trails, { params: { author: username } })
    .then(unwrap);
