import { fireEvent, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useLocalDesk } from "@/app/lab/trail-desk/use-local-desk";
import type { TrailFull } from "@/features/dossier/api";
import { TrailDesk } from "@/features/dossier/desk/trail-desk";
import { renderWithIntl } from "../utils/render";

const author = { username: "ana", displayName: "Ana", avatarUrl: null };
const item = (
  id: string,
  position: number,
  sectionId: string,
  status = "published",
): TrailFull["items"][number] => ({
  id,
  position,
  introText: null,
  sectionId,
  document: {
    id: `doc-${id}`,
    title: `Texto ${id}`,
    abstract: null,
    slug: id,
    typeName: "article",
    publishedAt: null,
    author,
    headings: [],
    status,
  },
});
const TRAIL: TrailFull = {
  id: "t",
  title: "React",
  description: null,
  slug: "react",
  status: "draft",
  code: "TRL-001",
  author,
  category: null,
  sections: [
    { id: "a", title: "Base", color: null, position: 1 },
    { id: "b", title: "Estado", color: null, position: 2 },
  ],
  items: [item("um", 1, "a"), item("dois", 2, "a", "draft")],
};
const DOCS = [
  { id: "x", title: "Hooks", typeName: "article", status: "published" },
  { id: "y", title: "Cache", typeName: "tutorial", status: "draft" },
  { id: "doc-um", title: "Texto um", typeName: "article", status: "published" },
];

function Desk() {
  const { trail, actions } = useLocalDesk(
    TRAIL,
    [{ id: "c", name: "Front-end" }],
    author,
    () => {},
  );
  return (
    <>
      <TrailDesk
        trail={trail}
        actions={actions}
        categories={[{ id: "c", name: "Front-end" }]}
        documents={DOCS}
        query=""
        onQuery={() => {}}
        saveState="saved"
      />
      <button
        type="button"
        onClick={() => actions.saveFields({ categoryId: "c" })}
      >
        set category
      </button>
    </>
  );
}

const strip = (name: string) => within(screen.getByRole("region", { name }));
const sheets = (name: string) =>
  strip(name)
    .queryAllByRole("button", { name: /^\d\d / })
    .map((b) => b.getAttribute("aria-label")?.split(",")[0]);

describe("trail desk", () => {
  beforeEach(() => {
    renderWithIntl(<Desk />);
  });

  it("plans several sheets in a row, in the tab whose + was pressed", async () => {
    fireEvent.click(
      screen.getByRole("button", { name: "Adicionar em Estado" }),
    );
    const title = await screen.findByRole("textbox", {
      name: "Título do texto",
    });
    for (const name of ["Efeitos", "Reducers"]) {
      fireEvent.change(title, { target: { value: name } });
      fireEvent.click(screen.getByRole("button", { name: "Criar folha" }));
    }
    fireEvent.click(screen.getByRole("button", { name: /close|fechar/i }));
    await screen.findByRole("region", { name: "Estado" });
    expect(sheets("Estado")).toEqual(["03 Efeitos", "04 Reducers"]);
    expect(
      strip("Estado").getAllByRole("button", { name: /A escrever/ }),
    ).toHaveLength(2);
  });

  it("adds several existing texts at once and leaves out those in the trail", async () => {
    fireEvent.click(
      screen.getByRole("button", { name: "Adicionar em Estado" }),
    );
    const dialog = within(await screen.findByRole("dialog"));
    expect(dialog.queryByText("Texto um")).toBeNull();
    for (const box of dialog.getAllByRole("checkbox")) fireEvent.click(box);
    fireEvent.click(dialog.getByRole("button", { name: "Adicionar 2 folhas" }));
    await screen.findByRole("region", { name: "Estado" });
    expect(sheets("Estado")).toEqual(["03 Hooks", "04 Cache"]);
  });

  it("moves a sheet by keyboard into the next, empty tab and keeps the focus on it", () => {
    const sheet = screen.getByRole("button", { name: /^02 Texto dois/ });
    fireEvent.keyDown(sheet, { key: "ArrowRight", altKey: true });
    expect(sheets("Base")).toEqual(["01 Texto um"]);
    expect(sheets("Estado")).toEqual(["02 Texto dois"]);
    expect(
      screen.getByRole("button", { name: /^02 Texto dois/ }),
    ).toHaveFocus();
  });

  it("edits a sheet in its panel: sticker and place", async () => {
    fireEvent.click(screen.getByRole("button", { name: /^01 Texto um/ }));
    const panel = within(await screen.findByRole("dialog"));
    expect(panel.getByRole("button", { name: "Antes" })).toBeDisabled();
    fireEvent.click(panel.getByRole("button", { name: "Entregar" }));
    expect(panel.getByRole("button", { name: "Entregar" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(panel.getByRole("button", { name: "Depois" }));
    expect(panel.getByText(/^02 ·/)).toBeInTheDocument();
  });

  it("publishes once nothing is missing, naming the sheets left out", async () => {
    expect(screen.getByRole("button", { name: "Publicar" })).toBeDisabled();
    expect(screen.getByText(/escolher uma categoria/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "set category" }));
    fireEvent.click(screen.getByRole("button", { name: "Publicar" }));
    const dialog = within(await screen.findByRole("alertdialog"));
    expect(dialog.getByText("Texto dois")).toBeInTheDocument();
    expect(dialog.queryByText("Texto um")).toBeNull();
    fireEvent.click(dialog.getByRole("button", { name: "Publicar" }));
    expect(
      await screen.findByRole("button", { name: "Despublicar" }),
    ).toBeInTheDocument();
  });
});

describe("the jacket", () => {
  it("counts only the sheets readers will see", () => {
    renderWithIntl(<Desk />);
    expect(screen.getByText("Trilha · 1 documento")).toBeInTheDocument();
  });
});
