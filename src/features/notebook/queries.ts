import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { updateDocument } from "@/features/documents/api";
import { documentKeys } from "@/features/documents/queries";
import type { Language } from "@/store/useLanguageStore";
import * as api from "./api";
import { EXAMPLE_PAGES, type ExamplePage, exampleBody } from "./example";
import { childrenOf, type Drop, moveNode, removeBranch } from "./tree-model";
import type { NotebookPage } from "./types";

export const notebookKeys = {
  all: ["notebook"] as const,
  tree: () => [...notebookKeys.all, "tree"] as const,
  /** The graph's links, and under it each page's backlinks: any save can change them. */
  links: () => [...notebookKeys.all, "links"] as const,
  backlinks: (id: string) => [...notebookKeys.links(), id] as const,
};

export const useNotebookTree = (enabled = true) =>
  useQuery({ queryKey: notebookKeys.tree(), queryFn: api.getTree, enabled });

export const usePageLinks = () =>
  useQuery({ queryKey: notebookKeys.links(), queryFn: api.getLinks });

export const useBacklinks = (id: string) =>
  useQuery({
    queryKey: notebookKeys.backlinks(id),
    queryFn: () => api.getBacklinks(id),
  });

/** Pages with the text in the title or body, from two letters on; the last results stay while the next ones load. */
export const usePageSearch = (q: string, enabled = true) => {
  const searching = enabled && q.length >= 2;
  const query = useQuery({
    queryKey: [...notebookKeys.all, "search", q],
    queryFn: () => api.searchPages(q.slice(0, 100)),
    enabled: searching,
    staleTime: 10_000,
    placeholderData: keepPreviousData,
  });
  return { ...query, searching };
};

/** Notes are taken elsewhere, so this asks again each time it is opened. */
export const useReading = () =>
  useQuery({
    queryKey: ["reading-notes"],
    queryFn: api.getReading,
    refetchOnMount: "always",
  });

/** Tree edits show at once; a failed call puts the old tree back, and every call ends with a refetch. */
function useTreeMutation<V>(
  mutationFn: (vars: V) => Promise<unknown>,
  optimistic: (tree: NotebookPage[], vars: V) => NotebookPage[],
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onMutate: async (vars: V) => {
      await queryClient.cancelQueries({ queryKey: notebookKeys.tree() });
      const before = queryClient.getQueryData<NotebookPage[]>(
        notebookKeys.tree(),
      );
      if (before)
        queryClient.setQueryData(notebookKeys.tree(), optimistic(before, vars));
      return { before };
    },
    onError: (_error, _vars, context) => {
      if (context?.before)
        queryClient.setQueryData(notebookKeys.tree(), context.before);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: notebookKeys.all }),
  });
}

type Move = { id: string; targetId: string; drop: Drop };

/** Where the page lands, read from the moved tree: its parent and its index among its new siblings. */
export function landing(tree: NotebookPage[], id: string) {
  const parentId = tree.find((p) => p.id === id)?.parentId ?? null;
  return {
    parentId,
    position: childrenOf(tree, parentId).findIndex((p) => p.id === id),
  };
}

export const useMovePage = () => {
  const queryClient = useQueryClient();
  return useTreeMutation<Move>(
    ({ id }) =>
      api.movePage(
        id,
        landing(
          queryClient.getQueryData<NotebookPage[]>(notebookKeys.tree()) ?? [],
          id,
        ),
      ),
    (tree, { id, targetId, drop }) => moveNode(tree, id, targetId, drop),
  );
};

export const useArchivePage = () =>
  useTreeMutation<string>(api.archivePage, (tree, id) =>
    removeBranch(tree, id),
  );

export const useRenamePage = () => {
  const queryClient = useQueryClient();
  return useTreeMutation<{ id: string; title: string }>(
    async ({ id, title }) => {
      await updateDocument(id, { title });
      await queryClient.invalidateQueries({
        queryKey: documentKeys.detail(id),
      });
    },
    (tree, { id, title }) =>
      tree.map((p) => (p.id === id ? { ...p, title } : p)),
  );
};

export const useCreatePage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.createPage,
    onSuccess: (page) => {
      queryClient.setQueryData<NotebookPage[]>(notebookKeys.tree(), (tree) =>
        tree ? [...tree, page] : [page],
      );
      void queryClient.invalidateQueries({ queryKey: notebookKeys.tree() });
    },
  });
};

export const useArchivedPages = () =>
  useQuery({
    queryKey: [...notebookKeys.all, "archived"],
    queryFn: api.getArchived,
  });

export const useRestorePage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.restorePage,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: notebookKeys.all }),
  });
};

export const useDeletePage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.deletePage,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: notebookKeys.all }),
  });
};

/** The pages that teach the notebook, in the person's language. Resolves to the first one's id. */
async function createExample(language: Language): Promise<string> {
  const { EXAMPLE_TEXTS } = await import("./example-texts");
  const text = EXAMPLE_TEXTS[language];
  const ids = {} as Record<ExamplePage, string>;
  try {
    // One at a time: the order they are made is their order in the tree.
    for (const key of EXAMPLE_PAGES) {
      const page = await api.createPage({
        title: text.titles[key],
        parentId: ids.start ?? null,
      });
      ids[key] = page.id;
    }
    // The bodies link to each other, so they wait for every page to exist.
    await Promise.all(
      EXAMPLE_PAGES.map((key) =>
        updateDocument(ids[key], { content: exampleBody(key, text, ids) }),
      ),
    );
  } catch (error) {
    // Half an example teaches nothing: take it out so the button can be tried again.
    if (ids.start) await api.archivePage(ids.start).catch(() => {});
    throw error;
  }
  return ids.start;
}

export const useCreateExample = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createExample,
    retry: false,
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: notebookKeys.all }),
  });
};

/** Files a passage on a page; the page's cached body and the tree's dates go stale. */
export const useAddSource = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      pageId,
      ...body
    }: { pageId: string } & Parameters<typeof api.addSource>[1]) =>
      api.addSource(pageId, body),
    onSuccess: (_, { pageId }) => {
      void queryClient.invalidateQueries({
        queryKey: documentKeys.detail(pageId),
      });
      void queryClient.invalidateQueries({ queryKey: notebookKeys.tree() });
    },
  });
};
