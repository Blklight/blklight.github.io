import { apiClient, unwrap } from "@/lib/api-client";
import type {
  AddChapterRequest,
  ApiResponse,
  BookFace,
  CoverStyle,
  CreateBookRequest,
  SectionKind,
  UpdateBookRequest,
  UpdateChapterRequest,
} from "@/types/api.types";

/** Every call to `/books` stays in this file. */

interface Person {
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

/** GET /api/v1/books/:username/:slug (and /:id for the author). */
export interface BookFull {
  id: string;
  title: string;
  description: string | null;
  coverImageUrl: string | null;
  coverStyle: CoverStyle | null;
  face: BookFace;
  slug: string;
  status: string;
  author: Person;
  category: Category | null;
  tags: { id: string; name: string; slug: string }[];
  /** First publication (ISO); null until the book is published. */
  publishedAt: string | null;
  /** The latest change to the book or any of its sections (ISO). */
  updatedAt: string;
  /** The book's sections in reading order (the API keeps the name `chapters`). */
  chapters: {
    id: string;
    kind: SectionKind;
    title: string | null;
    /** The section's own text (TipTap JSON); null for a linked chapter and the contents. */
    content: Record<string, unknown> | null;
    position: number;
    introText: string | null;
    outroText: string | null;
    /** Only a chapter that reads a published document has one. */
    document: {
      id: string;
      title: string;
      abstract: string | null;
      slug: string;
      typeName: string;
      publishedAt: string | null;
      author: Person;
    } | null;
    progress?: { isRead: boolean; readAt: string | null };
  }[];
  progress?: { lastChapterId: string | null };
}

export type BookSection = BookFull["chapters"][number];

/** A section's title as the reader shows it: its own, else its document's. */
export const sectionTitle = (section: BookSection) =>
  section.title || section.document?.title || "";

const books = "/api/v1/books";

export const getBook = (username: string, slug: string): Promise<BookFull> =>
  apiClient
    .get<ApiResponse<BookFull>>(
      `${books}/${encodeURIComponent(username)}/${encodeURIComponent(slug)}`,
    )
    .then(unwrap);

/* Routes that answer `data: null` on success are awaited without `unwrap`, which rejects empty data. */

export const markChapterRead = (bookId: string, chapterId: string) =>
  apiClient
    .patch<ApiResponse<unknown>>(`${books}/${bookId}/progress/${chapterId}`)
    .then(() => undefined);

/** GET /api/v1/books?author=: an author's published books, for their shelf. */
export interface BookShelf {
  author: Person;
  books: {
    id: string;
    title: string;
    description: string | null;
    slug: string;
    coverImageUrl: string | null;
    coverStyle: CoverStyle | null;
    face: BookFace;
    chapterCount: number;
    category: { name: string; slug: string } | null;
    /** Only for a signed-in reader who has started the book. */
    progress?: { read: number; lastChapterId: string | null };
  }[];
}

export const getBookShelf = (username: string): Promise<BookShelf> =>
  apiClient
    .get<ApiResponse<BookShelf>>(books, { params: { author: username } })
    .then(unwrap);

/* Authoring: the author's own books. */

export interface MyBook {
  id: string;
  title: string;
  slug: string;
  status: string;
  coverImageUrl: string | null;
  coverStyle: CoverStyle | null;
  face: BookFace;
  chapterCount: number;
  updatedAt: string;
}

export const listMyBooks = (): Promise<MyBook[]> =>
  apiClient.get<ApiResponse<MyBook[]>>(`${books}/me`).then(unwrap);

/** The author's own book, draft or published. */
export const getOwnBook = (id: string): Promise<BookFull> =>
  apiClient.get<ApiResponse<BookFull>>(`${books}/${id}`).then(unwrap);

export const createBook = (fields: CreateBookRequest) =>
  apiClient.post<ApiResponse<{ id: string }>>(books, fields).then(unwrap);

export const updateBook = (id: string, fields: UpdateBookRequest) =>
  apiClient.patch<ApiResponse<unknown>>(`${books}/${id}`, fields).then(unwrap);

export const publishBook = (id: string) =>
  apiClient.patch<ApiResponse<unknown>>(`${books}/${id}/publish`).then(unwrap);

export const unpublishBook = (id: string) =>
  apiClient
    .patch<ApiResponse<unknown>>(`${books}/${id}/unpublish`)
    .then(unwrap);

export const deleteBook = (id: string) =>
  apiClient
    .delete<ApiResponse<unknown>>(`${books}/${id}`)
    .then(() => undefined);

export const addChapter = (id: string, fields: AddChapterRequest) =>
  apiClient
    .post<ApiResponse<{ id: string }>>(`${books}/${id}/chapters`, fields)
    .then(unwrap);

export const updateChapter = (
  id: string,
  chapterId: string,
  fields: UpdateChapterRequest,
) =>
  apiClient
    .patch<ApiResponse<unknown>>(`${books}/${id}/chapters/${chapterId}`, fields)
    .then(unwrap);

export const removeChapter = (id: string, chapterId: string) =>
  apiClient
    .delete<ApiResponse<unknown>>(`${books}/${id}/chapters/${chapterId}`)
    .then(() => undefined);

/** The full reading order, every chapter once. */
export const reorderChapters = (id: string, order: string[]) =>
  apiClient
    .patch<ApiResponse<unknown>>(`${books}/${id}/chapters/reorder`, {
      chapters: order.map((chapterId, i) => ({
        id: chapterId,
        position: i + 1,
      })),
    })
    .then(() => undefined);
