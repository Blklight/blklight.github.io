import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ExercisesAside } from "@/components/escrever/editor/exercises-aside";
import { ExercisesInText } from "@/components/escrever/editor/exercises-in-text";
import { QueryProvider } from "@/components/query-provider";
import { PracticeEnd } from "@/components/tutorial/practice-entry";
import { TutorialDocument } from "@/components/tutorial/tutorial-document";
import { getMyDocumentById } from "@/features/documents/api";
import * as api from "@/features/tutorial/api";
import {
  ExercisesNode,
  moveExercise,
  placeBlock,
  placedBlocks,
  removeBlock,
  renameBlock,
} from "@/features/tutorial/exercises-node";
import { getQueryClient } from "@/lib/query-client";
import { useAuthStore } from "@/store/useAuthStore";
import type { ExerciseSummary } from "@/types/api/exercises";
import { renderWithIntl } from "../utils/render";

vi.mock("@/features/tutorial/api");
vi.mock("@/features/documents/api", async (original) => ({
  ...(await original<typeof import("@/features/documents/api")>()),
  getMyDocumentById: vi.fn(),
}));

const QUIZ: ExerciseSummary = {
  id: "q",
  type: "quiz",
  level: "beginner",
  data: { question: "Qual?", options: ["Uma", "Outra"] },
};

beforeEach(() => {
  getQueryClient().clear();
  vi.resetAllMocks();
});

describe("TutorialDocument", () => {
  const show = (exercises: ExerciseSummary[]) =>
    renderWithIntl(
      <QueryProvider>
        <TutorialDocument
          blocks={[]}
          documentId="d"
          path="/ana/x"
          exercises={exercises}
        >
          <p>Teoria</p>
          <PracticeEnd />
        </TutorialDocument>
      </QueryProvider>,
    );

  it("sends a visitor to sign in and back, without asking for the progress", async () => {
    useAuthStore.setState({ isAuthenticated: false });
    show([QUIZ]);
    await userEvent.click(screen.getByRole("button", { name: /praticar/i }));
    expect(screen.getByText("Entrar para responder")).toHaveAttribute(
      "href",
      "/auth?next=%2Fana%2Fx",
    );
    expect(api.getExercises).not.toHaveBeenCalled();
  });

  it("marks what the reader solves", async () => {
    useAuthStore.setState({ isAuthenticated: true });
    vi.mocked(api.getExercises)
      .mockResolvedValueOnce([{ ...QUIZ, solved: false }])
      .mockResolvedValue([{ ...QUIZ, solved: true }]);
    vi.mocked(api.submitAnswer).mockResolvedValue({
      isCorrect: true,
      attemptsCount: 1,
      explanation: "Porque sim.",
    });
    show([QUIZ]);
    await userEvent.click(screen.getByRole("button", { name: /praticar/i }));
    await userEvent.click(screen.getByRole("radio", { name: /outra/i }));
    await userEvent.click(screen.getByRole("button", { name: "Responder" }));
    // On the panel and on the block in the text.
    expect(await screen.findAllByText("1 de 1 resolvidos")).toHaveLength(2);
    expect(api.submitAnswer).toHaveBeenCalledWith("q", {
      type: "quiz",
      answerIndex: 1,
    });
  });

  it("reads as an article without exercises", () => {
    useAuthStore.setState({ isAuthenticated: false });
    show([]);
    expect(screen.getByText("Teoria")).toBeVisible();
    expect(screen.queryByRole("button", { name: /praticar/i })).toBeNull();
  });
});

const textEditor = (content = "<p>Um</p><p>Dois</p>") =>
  new Editor({ extensions: [StarterKit, ExercisesNode], content });

describe("blocks in the text", () => {
  // jsdom has no layout to scroll.
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  const nodes = (editor: Editor) =>
    editor
      .getJSON()
      .content?.map((n) =>
        n.type === "exercises"
          ? (n.attrs?.blockId ?? n.attrs?.exerciseId ?? "rest")
          : n.type,
      )
      .slice(0, 3);
  const groups = (editor: Editor) =>
    placedBlocks(editor.state.doc).map((b) => [b.key, b.ids, b.title]);

  it("goes after the cursor's paragraph and moves with its group instead of repeating", () => {
    const editor = textEditor();
    editor.commands.setTextSelection(3);
    placeBlock(editor, "k", "a");
    expect(nodes(editor)).toEqual(["paragraph", "k", "paragraph"]);
    renameBlock(editor, "k", "useState");
    moveExercise(editor, "b", "k");

    editor.commands.setTextSelection(7);
    placeBlock(editor, "k");
    expect(nodes(editor)).toEqual(["paragraph", "paragraph", "k"]);
    placeBlock(editor, "rest");
    expect(groups(editor)).toEqual([
      ["k", ["a", "b"], "useState"],
      ["rest", null, ""],
    ]);
  });

  it("goes to the end of a text nobody clicked yet", () => {
    const editor = textEditor();
    placeBlock(editor, "k");
    expect(nodes(editor)).toEqual(["paragraph", "paragraph", "k"]);
  });

  it("keeps each exercise in one block, also in the older ones and in a copy as HTML", () => {
    const editor = textEditor('<div data-exercises="a"></div><p>Um</p>');
    expect(groups(editor)).toEqual([["a", ["a"], ""]]);
    moveExercise(editor, "b", "a");
    renameBlock(editor, "a", "Efeitos");
    editor.commands.setTextSelection(3);
    placeBlock(editor, "k", "a");
    expect(groups(editor)).toEqual([
      ["a", ["b"], "Efeitos"],
      ["k", ["a"], ""],
    ]);
    expect(groups(textEditor(editor.getHTML()))).toEqual(groups(editor));
    moveExercise(editor, "a", null);
    expect(groups(textEditor(editor.getHTML()))[1]).toEqual(["k", [], ""]);
    removeBlock(editor, "a");
    expect(groups(editor)).toEqual([["k", [], ""]]);
  });
});

describe("ExercisesAside", () => {
  const editor = textEditor();
  const aside = (open: boolean, documentId?: string) => (
    <QueryProvider>
      <ExercisesAside
        editor={editor}
        open={open}
        documentId={documentId}
        onClose={() => {}}
      />
    </QueryProvider>
  );

  it("asks for a saved document first", () => {
    renderWithIntl(aside(true));
    expect(screen.getByText(/dê um título ao tutorial/i)).toBeVisible();
    expect(api.getExercises).not.toHaveBeenCalled();
  });

  it("keeps a form in progress while another panel is open", async () => {
    vi.mocked(api.getExercises).mockResolvedValue([]);
    const { rerender } = renderWithIntl(aside(true, "d"));
    await userEvent.click(
      await screen.findByRole("button", { name: "Prática" }),
    );
    await userEvent.type(screen.getByLabelText("O que fazer"), "Monte");
    rerender(aside(false, "d"));
    expect(screen.getByLabelText("O que fazer")).not.toBeVisible();
    const leaving = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(leaving);
    expect(leaving.defaultPrevented).toBe(true);
    rerender(aside(true, "d"));
    await waitFor(() =>
      expect(screen.getByLabelText("O que fazer")).toHaveValue("Monte"),
    );
  });
});

describe("ExercisesInText", () => {
  it("shows the author the block readers get at the end, until one is in the text", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    vi.mocked(getMyDocumentById).mockResolvedValue({
      isAssessment: true,
    } as never);
    const practice: ExerciseSummary = {
      id: "p",
      type: "practice",
      level: "beginner",
      data: { prompt: "Monte" },
    };
    vi.mocked(api.getExercises).mockResolvedValue([QUIZ, practice]);
    const editor = textEditor();
    renderWithIntl(
      <QueryProvider>
        <ExercisesInText
          editor={editor}
          documentId="d"
          open={false}
          onOpen={() => {}}
        >
          <p>Texto</p>
        </ExercisesInText>
      </QueryProvider>,
    );
    expect(await screen.findByText("1 questão")).toBeInTheDocument();
    // An assessment has one block for all: the one of a question only sets its order.
    act(() => placeBlock(editor, "k", "q"));
    expect(screen.getByText("1 questão")).toBeInTheDocument();
    act(() => placeBlock(editor, "rest"));
    await waitFor(() => expect(screen.queryByText("1 questão")).toBeNull());
  });

  it("shows the end block while some exercise is in no block", async () => {
    Element.prototype.scrollIntoView = vi.fn();
    vi.mocked(getMyDocumentById).mockResolvedValue({} as never);
    vi.mocked(api.getExercises).mockResolvedValue([QUIZ, { ...QUIZ, id: "r" }]);
    const editor = textEditor();
    renderWithIntl(
      <QueryProvider>
        <ExercisesInText
          editor={editor}
          documentId="d"
          open={false}
          onOpen={() => {}}
        >
          <p>Texto</p>
        </ExercisesInText>
      </QueryProvider>,
    );
    expect(await screen.findByText("2 exercícios")).toBeInTheDocument();
    act(() => placeBlock(editor, "k", "q"));
    expect(await screen.findByText("1 exercício")).toBeInTheDocument();
    act(() => moveExercise(editor, "r", "k"));
    await waitFor(() => expect(screen.queryByText("1 exercício")).toBeNull());
  });
});
