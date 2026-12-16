import { act, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Dossier } from "@/components/dossier/dossier";
import { ARTICLES_BY_ID, TRAIL_REACT } from "@/features/dossier/mock";
import { trailToDossier } from "@/features/dossier/trail-adapter";
import { renderWithIntl } from "../utils/render";

const data = trailToDossier(TRAIL_REACT, ARTICLES_BY_ID);

// jsdom has no element scrolling; the index scrolls its current row into view.
Element.prototype.scrollTo ??= () => {};

// jsdom lays nothing out: a stage wide enough for the spread, not for the index beside it.
Element.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 1400, 808);

function setup() {
  renderWithIntl(
    <Dossier
      cover={data.cover}
      sections={data.sections}
      sheets={data.sheets}
      readIds={new Set()}
      renderCard={(s, ctx) => <h3 id={ctx.titleId}>{s.title}</h3>}
      renderDocument={(s) => <h1>{s.title}</h1>}
      renderNotes={() => <p>Notas</p>}
      getBody={() => Promise.resolve("")}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: /abrir dossiê/i }));
}

const page = () => screen.getByText(/^(Doc\. \d+ de \d+|Anotações)$/);
const coverEars = () => screen.getAllByRole("button", { name: "TRL-004" });

describe("Dossier navigation", () => {
  it("opens on the first document", () => {
    setup();
    expect(page()).toHaveTextContent("Doc. 01 de 12");
  });

  it("jumps to a section's first document from its ear", () => {
    setup();
    const ear = screen.getByRole("button", { name: "02 Estado e efeitos" });
    fireEvent.click(ear);
    expect(page()).toHaveTextContent("Doc. 05 de 12");
    expect(ear).toHaveAttribute("aria-current", "true");
  });

  it("pages with the arrow keys", () => {
    setup();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(page()).toHaveTextContent("Doc. 02 de 12");
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(page()).toHaveTextContent("Doc. 01 de 12");
  });

  it("turns the last sheet back from its other side", () => {
    setup();
    expect(
      screen.queryByRole("button", { name: /^Voltar ao documento/ }),
    ).toBeNull();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    fireEvent.keyDown(window, { key: "ArrowRight" });
    fireEvent.click(
      screen.getByRole("button", { name: /^Voltar ao documento 02/ }),
    );
    expect(page()).toHaveTextContent("Doc. 02 de 12");
  });

  it("goes back to a turned section from its ear", () => {
    setup();
    fireEvent.click(
      screen.getByRole("button", { name: "02 Estado e efeitos" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "01 Fundamentos" }));
    expect(page()).toHaveTextContent("Doc. 01 de 12");
  });

  it("marks the current document in the index", () => {
    setup();
    const index = screen.getByRole("navigation", { name: "Sumário" });
    fireEvent.click(within(index).getByRole("button", { name: /^3\./ }));
    expect(page()).toHaveTextContent("Doc. 03 de 12");
    fireEvent.click(screen.getByRole("button", { name: "Sumário" }));
    const docked = screen.getByRole("navigation", { name: "Sumário" });
    expect(
      within(docked).getByRole("button", { name: /^3\./ }),
    ).toHaveAttribute("aria-current", "true");
  });

  it("moves the index to the side of the screen once a sheet covers its place", () => {
    setup();
    const tab = () => screen.queryByRole("button", { name: "Sumário" });
    const index = () =>
      screen.queryAllByRole("navigation", { name: "Sumário" });
    expect(index()).toHaveLength(1);
    expect(tab()).toBeNull();

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(index()).toHaveLength(0);
    expect(tab()).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(tab() as HTMLElement);
    expect(index()).toHaveLength(1);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(index()).toHaveLength(0);
    expect(tab()).toHaveFocus();

    fireEvent.click(tab() as HTMLElement);
    fireEvent.click(within(index()[0]).getByRole("button", { name: /^5\./ }));
    expect(page()).toHaveTextContent("Doc. 05 de 12");
    expect(index()).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: "01 Fundamentos" }));
    expect(index()).toHaveLength(1);
    expect(tab()).toBeNull();
  });

  it("from the notes, the cover ear turns the pile back, then closes", () => {
    setup();
    fireEvent.click(coverEars()[0]);
    expect(page()).toHaveTextContent("Anotações");
    fireEvent.click(coverEars().at(-1) as HTMLElement);
    expect(page()).toHaveTextContent("Doc. 01 de 12");
    fireEvent.click(coverEars().at(-1) as HTMLElement);
    expect(
      screen.getByRole("button", { name: /abrir dossiê/i }),
    ).toBeInTheDocument();
  });

  it("turns a section's ear along with its first sheet only", () => {
    // Same as the stubbed rect: the folder is not scaled.
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(1400);
    setup();
    const ear = screen.getByRole("button", { name: "01 Fundamentos" });
    const turnOf = () =>
      ear.closest<HTMLElement>("[style*=rotateY]")?.style.transform;
    const drag = (name: RegExp) => {
      const sheet = screen.getByRole("heading", { name });
      fireEvent.pointerDown(sheet, { clientX: 900, clientY: 300 });
      fireEvent.pointerMove(sheet, { clientX: 700, clientY: 300 });
    };
    drag(/./);
    expect(turnOf()).not.toContain("rotateY(0deg)");
    fireEvent.pointerCancel(screen.getByRole("heading", { name: /./ }));
    expect(turnOf()).toContain("rotateY(0deg)");

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(turnOf()).toContain("rotateY(-180deg)");
    drag(/./);
    expect(turnOf()).toContain("rotateY(-180deg)");
    vi.restoreAllMocks();
  });
});

describe("Dossier on a small screen", () => {
  const wide = Element.prototype.getBoundingClientRect;
  beforeEach(() => {
    Element.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 390, 700);
    vi.stubGlobal("innerWidth", 390);
  });
  afterEach(() => {
    Element.prototype.getBoundingClientRect = wide;
    vi.unstubAllGlobals();
  });

  it("keeps the index behind its tab from the first sheet on", () => {
    setup();
    const tab = screen.getByRole("button", { name: "Sumário" });
    expect(tab).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(tab);
    fireEvent.click(screen.getByRole("button", { name: /^2\./ }));
    expect(tab).toHaveAttribute("aria-expanded", "false");
    expect(page()).toHaveTextContent("Doc. 02 de 12");
  });

  it("Escape while reading puts away the index, then closes the document", async () => {
    const onFocusChange = vi.fn();
    const body = Promise.resolve("");
    vi.stubGlobal("scrollTo", vi.fn());
    renderWithIntl(
      <Dossier
        cover={data.cover}
        sections={data.sections}
        sheets={data.sheets}
        readIds={new Set()}
        initialState={{ mode: "focus", index: 0 }}
        onFocusChange={onFocusChange}
        renderCard={(s) => s.title}
        renderDocument={(s) => <h1>{s.title}</h1>}
        renderNotes={() => null}
        getBody={() => body}
      />,
    );
    // Until the body settles, act() holds back every other update.
    await act(async () => {});
    const tab = screen.getByRole("button", { name: "Sumário" });
    fireEvent.click(tab);
    expect(tab).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(tab).toHaveAttribute("aria-expanded", "false");
    expect(onFocusChange).toHaveBeenLastCalledWith(data.sheets[0]);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onFocusChange).toHaveBeenLastCalledWith(undefined);
  });
});
