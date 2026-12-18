import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/components/i18n-provider";
import * as api from "@/features/dossier/api";
import {
  ownTrailKey,
  useDeskActions,
} from "@/features/dossier/desk/use-desk-actions";

const push = vi.fn();
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push }),
}));
vi.mock("@/features/dossier/api", async (original) => ({
  ...(await original<typeof api>()),
  getOwnTrail: vi.fn(),
  reorderTrail: vi.fn(),
  updateTrail: vi.fn(),
  updateTrailItem: vi.fn(),
  deleteTrail: vi.fn(),
}));
const mocked = vi.mocked(api);

const author = { username: "ana", displayName: "Ana", avatarUrl: null };
/** The server's trail: the mocks below change it, as the API would. */
let server: api.TrailFull;
const seed = (): api.TrailFull => ({
  id: "t",
  title: "React",
  description: null,
  slug: "react",
  status: "draft",
  code: null,
  author,
  sections: [{ id: "s", title: "Base", color: null, position: 1 }],
  items: ["a", "b", "c"].map((id, i) => ({
    id,
    position: i + 1,
    introText: null,
    sectionId: "s",
    document: {
      id: `d-${id}`,
      status: "published",
      title: id,
      abstract: null,
      slug: id,
      typeName: "article",
      publishedAt: null,
      author,
      headings: [],
    },
  })),
});

const order = (trail?: api.TrailFull) =>
  [...(trail?.items ?? [])]
    .sort((x, y) => x.position - y.position)
    .map((i) => i.id)
    .join("");

function setup() {
  const client = new QueryClient();
  client.setQueryData(ownTrailKey("t"), server);
  const announce = vi.fn();
  const hook = renderHook(() => useDeskActions("t", announce), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>
        <I18nProvider>{children}</I18nProvider>
      </QueryClientProvider>
    ),
  });
  const shown = () => client.getQueryData<api.TrailFull>(ownTrailKey("t"));
  return { ...hook, announce, shown };
}

beforeEach(() => {
  vi.clearAllMocks();
  server = seed();
  mocked.getOwnTrail.mockImplementation(async () => server);
  mocked.reorderTrail.mockImplementation(async (_id, ids) => {
    server = {
      ...server,
      items: server.items.map((i) => ({
        ...i,
        position: ids.indexOf(i.id) + 1,
      })),
    };
  });
  mocked.updateTrail.mockResolvedValue({});
  mocked.updateTrailItem.mockResolvedValue({});
  mocked.deleteTrail.mockResolvedValue(undefined);
});

describe("useDeskActions", () => {
  it("keeps the newest order while quick moves are saved one at a time", async () => {
    const { result, shown } = setup();
    const seen: string[] = [];
    act(() => {
      result.current.actions.place("a", "s", 2);
      seen.push(order(shown()));
      result.current.actions.place("b", "s", 2);
      seen.push(order(shown()));
    });
    expect(seen).toEqual(["bca", "cab"]);
    await waitFor(() => expect(result.current.saveState).toBe("saved"));
    expect(
      mocked.reorderTrail.mock.calls.map(([, ids]) => ids.join("")),
    ).toEqual(["bca", "cab"]);
    expect(order(shown())).toBe("cab");
  });

  it("goes back to the server's trail when a move fails", async () => {
    mocked.reorderTrail.mockRejectedValueOnce(new Error("offline"));
    const { result, shown, announce } = setup();
    act(() => result.current.actions.place("a", "s", 2));
    expect(order(shown())).toBe("bca");
    await waitFor(() => expect(result.current.saveState).toBe("error"));
    expect(order(shown())).toBe("abc");
    expect(announce).toHaveBeenCalledWith(expect.any(String), "error");
  });

  it("never saves an empty title, and sends what is typed when the desk closes", async () => {
    const { result, unmount } = setup();
    act(() => {
      result.current.actions.saveFields({ title: "R" });
      result.current.actions.saveFields({ title: "  " });
      result.current.actions.saveFields({ description: "Base" });
      result.current.actions.updateItem("a", { introText: "Comece" });
    });
    expect(mocked.updateTrail).not.toHaveBeenCalled();
    unmount();
    await waitFor(() =>
      expect(mocked.updateTrailItem).toHaveBeenCalledWith("t", "a", {
        introText: "Comece",
      }),
    );
    expect(mocked.updateTrail).toHaveBeenCalledWith("t", {
      description: "Base",
    });
  });

  it("shows a sheet published elsewhere when the window gets focus back", async () => {
    const { shown } = setup();
    server = { ...server, title: "Outra janela" };
    window.dispatchEvent(new Event("focus"));
    await waitFor(() => expect(shown()?.title).toBe("Outra janela"));
  });

  it("deletes the trail, drops what was typed and leaves the desk", async () => {
    const { result } = setup();
    act(() => {
      result.current.actions.saveFields({ title: "Novo" });
      result.current.actions.remove();
    });
    await waitFor(() => expect(push).toHaveBeenCalledWith("/write"));
    expect(mocked.updateTrail).not.toHaveBeenCalled();
    expect(mocked.getOwnTrail).not.toHaveBeenCalled();
  });
});
