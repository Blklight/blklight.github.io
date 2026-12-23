import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Dossier } from "@/components/dossier/dossier";
import { OpenDocument } from "@/components/dossier/open-document";
import { CardLevel } from "@/components/feed/cards/parts";
import { I18nProvider } from "@/components/i18n-provider";
import { SideReader } from "@/components/notebook/side-reader";
import { QueryProvider } from "@/components/query-provider";
import { getQueryClient } from "@/lib/query-client";
import type { DocumentCard, DocumentFull } from "@/types/api.types";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/trail/ana/redes",
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/lib/api-client", async (original) => ({
  ...(await original<typeof import("@/lib/api-client")>()),
  apiClient: { get },
}));

Element.prototype.scrollTo ??= () => {};
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
Range.prototype.getBoundingClientRect ??= () => new DOMRect();
window.scrollBy = () => {};
window.scrollTo = () => {};

const TUTORIAL = {
  id: "d",
  title: "Redes",
  abstract: null,
  content: {
    type: "doc",
    content: [
      { type: "paragraph", content: [{ type: "text", text: "A teoria" }] },
    ],
  },
  coverImageUrl: null,
  slug: "redes",
  typeName: "tutorial",
  publishedAt: "2026-12-01T12:00:00.000Z",
  updatedAt: "2026-12-01T12:00:00.000Z",
  author: { username: "ana", displayName: "Ana", avatarUrl: null },
  authorship: { publicIdentifier: "PLT-1" },
  style: { typography: "sans" },
  likes: { likesCount: 0, likedByMe: null },
  category: null,
  tags: [],
  organization: null,
  exercises: [
    { id: "p", type: "practice", level: "beginner", data: { prompt: "Monte" } },
  ],
} as unknown as DocumentFull;

const wrap = (ui: React.ReactNode) =>
  render(
    <I18nProvider>
      <QueryProvider>{ui}</QueryProvider>
    </I18nProvider>,
  );
const panel = () => screen.queryByRole("region", { name: "Exercícios" });

beforeEach(() => {
  getQueryClient().clear();
  get.mockReset();
  get.mockImplementation(async (url: string) => ({
    data: {
      data: url.includes("/notebook/")
        ? { username: "ana", slug: "redes" }
        : TUTORIAL,
    },
  }));
});

describe("a tutorial read inside a trail", () => {
  it("opens the exercises beside it, and Escape closes them before the document", async () => {
    const body = Promise.resolve(TUTORIAL);
    await act(async () => {
      wrap(
        <Dossier
          cover={{
            code: "TRL-1",
            title: "Trilha",
            statusLabel: "",
            subtitle: "",
            author: "Ana",
          }}
          sections={[]}
          sheets={[
            { id: "d", slug: "redes", title: "Redes", headings: [], data: {} },
          ]}
          readIds={new Set()}
          initialState={{ mode: "focus", index: 0 }}
          renderCard={(s, ctx) => <h3 id={ctx.titleId}>{s.title}</h3>}
          renderDocument={(_, doc) =>
            doc && typeof doc !== "string" ? (
              <OpenDocument document={doc} />
            ) : null
          }
          renderNotes={() => null}
          renderAside={() => <p>Anotações da margem</p>}
          getBody={() => body}
        />,
      );
    });
    const practice = await screen.findByRole("button", { name: "Praticar" });
    await userEvent.click(practice);
    expect(panel()).toHaveFocus();
    expect(screen.getByText("Entrar para guardar o progresso")).toHaveAttribute(
      "href",
      `/auth?next=${encodeURIComponent("/trail/ana/redes?doc=redes")}`,
    );

    await userEvent.keyboard("{Escape}");
    expect(panel()).toBeNull();
    expect(practice).toHaveFocus();
    expect(screen.getByText("A teoria")).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByText("A teoria")).toBeNull();
  });
});

describe("a tutorial read beside the notebook", () => {
  it("puts the exercises over the text and comes back to it", async () => {
    const onClose = vi.fn();
    wrap(
      <SideReader
        source={{
          documentId: "d",
          title: "Redes",
          username: "ana",
          slug: "redes",
          author: "Ana",
          typeName: "tutorial",
          quote: "A teoria",
          prefix: "",
          suffix: "",
        }}
        onClose={onClose}
      />,
    );
    const practice = await screen.findByRole("button", { name: "Praticar" });
    await userEvent.click(practice);
    expect(panel()).toHaveFocus();
    expect(practice.closest("[inert]")).not.toBeNull();

    await userEvent.keyboard("{Escape}");
    expect(panel()).toBeNull();
    expect(practice).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("opens a graded tutorial as an assessment", async () => {
    get.mockImplementation(async (url: string) => ({
      data: {
        data: url.includes("/notebook/")
          ? { username: "ana", slug: "redes" }
          : {
              ...TUTORIAL,
              isAssessment: true,
              exercises: [
                {
                  id: "q",
                  type: "quiz",
                  level: "beginner",
                  data: { question: "Qual?", options: ["a", "b"] },
                },
              ],
            },
      },
    }));
    wrap(
      <SideReader
        source={{
          documentId: "d",
          title: "Redes",
          username: "ana",
          slug: "redes",
          author: "Ana",
          typeName: "tutorial",
          quote: "A teoria",
          prefix: "",
          suffix: "",
        }}
        onClose={vi.fn()}
      />,
    );
    await userEvent.click(
      await screen.findByRole("button", { name: "Fazer avaliação" }),
    );
    expect(screen.getByRole("region", { name: "Avaliação" })).toHaveFocus();
    expect(screen.getByText("Entrar para fazer")).toBeInTheDocument();
  });
});

describe("CardLevel", () => {
  const card = (exerciseLevels?: DocumentCard["exerciseLevels"]) =>
    ({ exerciseLevels }) as DocumentCard;

  it("names the range, whatever the order it came in", () => {
    wrap(<CardLevel doc={card(["advanced", "beginner"])} />);
    expect(screen.getByText("Iniciante a Avançado")).toBeVisible();
  });
  it("names a single level once", () => {
    wrap(<CardLevel doc={card(["intermediate"])} />);
    expect(screen.getByText("Intermediário")).toBeVisible();
  });
  it("says nothing without exercises", () => {
    wrap(<CardLevel doc={card([])} />);
    expect(screen.queryByText(/nível/i)).toBeNull();
  });
  it("marks a graded tutorial", () => {
    wrap(<CardLevel doc={{ isAssessment: true } as DocumentCard} />);
    expect(screen.getByText("Avaliação")).toBeVisible();
  });
});
