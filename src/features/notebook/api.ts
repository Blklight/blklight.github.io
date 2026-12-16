import { apiClient, unwrap } from "@/lib/api-client";
import type { paths } from "@/types/api.generated";
import type { ApiResponse } from "@/types/api.types";
import type {
  ArchivedPage,
  Backlink,
  DocumentRef,
  NotebookPage,
  PageEdge,
  ReadingGroup,
  SearchHit,
} from "./types";

type CreatePageBody =
  paths["/api/v1/notebook/pages"]["post"]["requestBody"]["content"]["application/json"];
type MovePageBody =
  paths["/api/v1/notebook/pages/{id}/move"]["patch"]["requestBody"]["content"]["application/json"];

/** Pages ordered by position; siblings keep that order. */
export const getTree = (): Promise<NotebookPage[]> =>
  apiClient
    .get<ApiResponse<NotebookPage[]>>("/api/v1/notebook/tree")
    .then(unwrap);

export const getLinks = (): Promise<PageEdge[]> =>
  apiClient.get<ApiResponse<PageEdge[]>>("/api/v1/notebook/links").then(unwrap);

export const getBacklinks = (id: string): Promise<Backlink[]> =>
  apiClient
    .get<ApiResponse<Backlink[]>>(`/api/v1/notebook/pages/${id}/backlinks`)
    .then(unwrap);

export const searchPages = (q: string): Promise<SearchHit[]> =>
  apiClient
    .get<ApiResponse<SearchHit[]>>("/api/v1/notebook/search", { params: { q } })
    .then(unwrap);

export const getReading = (): Promise<ReadingGroup[]> =>
  apiClient
    .get<ApiResponse<ReadingGroup[]>>("/api/v1/notebook/reading")
    .then(unwrap);

/** Finds a filed document by id, wherever it is published now. */
export const getDocumentRef = (id: string): Promise<DocumentRef> =>
  apiClient
    .get<ApiResponse<DocumentRef>>(`/api/v1/notebook/documents/${id}`)
    .then(unwrap);

export const createPage = (body: CreatePageBody): Promise<NotebookPage> =>
  apiClient
    .post<ApiResponse<NotebookPage>>("/api/v1/notebook/pages", body)
    .then(unwrap);

export const movePage = (id: string, body: MovePageBody): Promise<void> =>
  apiClient
    .patch<ApiResponse<null>>(`/api/v1/notebook/pages/${id}/move`, body)
    .then(() => undefined);

/** Archives the page and everything inside it. */
export const archivePage = (id: string): Promise<void> =>
  apiClient
    .patch<ApiResponse<null>>(`/api/v1/notebook/pages/${id}/archive`)
    .then(() => undefined);

export const getArchived = (): Promise<ArchivedPage[]> =>
  apiClient
    .get<ApiResponse<ArchivedPage[]>>("/api/v1/notebook/archived")
    .then(unwrap);

/** Brings the page back with what was archived along with it. */
export const restorePage = (id: string): Promise<void> =>
  apiClient
    .patch<ApiResponse<null>>(`/api/v1/notebook/pages/${id}/restore`)
    .then(() => undefined);

/** Only an archived page can be deleted; what was archived with it goes too. */
export const deletePage = (id: string): Promise<void> =>
  apiClient
    .delete<ApiResponse<null>>(`/api/v1/notebook/pages/${id}`)
    .then(() => undefined);

type AddSourceBody =
  paths["/api/v1/notebook/pages/{id}/sources"]["post"]["requestBody"]["content"]["application/json"];

/** Files a passage of a published document at the end of a page. */
export const addSource = (pageId: string, body: AddSourceBody): Promise<void> =>
  apiClient
    .post<ApiResponse<null>>(`/api/v1/notebook/pages/${pageId}/sources`, body)
    .then(() => undefined);
