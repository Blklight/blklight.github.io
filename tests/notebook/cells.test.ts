import { Editor } from "@tiptap/core";
import { NodeSelection } from "@tiptap/pm/state";
import StarterKit from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";
import {
  cellPositions,
  moveBlock,
  NotebookCells,
  openOutput,
  selectCell,
} from "@/features/notebook/cells";
import { NoteNode } from "@/features/notebook/note-node";
import { type SourceAttrs, SourceNode } from "@/features/notebook/source-node";
import { SubpageNode } from "@/features/notebook/subpage-node";

const p = (text: string) => ({
  type: "paragraph",
  content: [{ type: "text", text }],
});
const code = (text: string) => ({
  type: "codeBlock",
  content: [{ type: "text", text }],
});

function setup() {
  return new Editor({
    extensions: [StarterKit, SubpageNode, NotebookCells],
    content: {
      type: "doc",
      content: [
        p("a"),
        code("x = 1"),
        p("b"),
        { type: "subpage", attrs: { pageId: "child" } },
        code("y = 2"),
        p("c"),
      ],
    },
  });
}

const kinds = (editor: Editor) => editor.getJSON().content?.map((n) => n.type);
const key = (editor: Editor, k: string, alt = false) =>
  editor.view.someProp("handleKeyDown", (f) =>
    f(editor.view, new KeyboardEvent("keydown", { key: k, altKey: alt })),
  );

describe("notebook cells", () => {
  it("finds the cells, leaving text out", () => {
    const editor = setup();
    expect(
      cellPositions(editor.state.doc).map(
        (pos) => editor.state.doc.nodeAt(pos)?.type.name,
      ),
    ).toEqual(["codeBlock", "subpage", "codeBlock"]);
  });

  it("walks cells with the arrows once one is selected whole", () => {
    const editor = setup();
    const [first, second] = cellPositions(editor.state.doc);
    selectCell(editor, first);
    key(editor, "ArrowDown");
    expect(editor.state.selection).toBeInstanceOf(NodeSelection);
    expect(editor.state.selection.from).toBe(second);
  });

  it("moves a block and keeps it selected", () => {
    const editor = setup();
    selectCell(editor, cellPositions(editor.state.doc)[0]);
    moveBlock(editor, -1);
    expect(kinds(editor)).toEqual([
      "codeBlock",
      "paragraph",
      "paragraph",
      "subpage",
      "codeBlock",
      "paragraph",
    ]);
    expect((editor.state.selection as NodeSelection).node.type.name).toBe(
      "codeBlock",
    );
    moveBlock(editor, 1);
    moveBlock(editor, 1);
    expect(kinds(editor)).toEqual([
      "paragraph",
      "paragraph",
      "codeBlock",
      "subpage",
      "codeBlock",
      "paragraph",
    ]);
  });

  it("Esc selects the cell holding the cursor; Enter goes back in", () => {
    const editor = setup();
    editor.commands.setTextSelection(cellPositions(editor.state.doc)[0] + 2);
    key(editor, "Escape");
    expect(editor.state.selection).toBeInstanceOf(NodeSelection);
    key(editor, "Enter");
    expect(editor.state.selection).not.toBeInstanceOf(NodeSelection);
    expect(editor.state.selection.$from.parent.type.name).toBe("codeBlock");
  });

  it("Enter on a subpage opens it instead of splitting the page", () => {
    const editor = setup();
    const opened: string[] = [];
    editor.storage.subpage.open = (id) => opened.push(id);
    selectCell(editor, cellPositions(editor.state.doc)[1]);
    key(editor, "Enter");
    expect(opened).toEqual(["child"]);
    expect(kinds(editor)).toHaveLength(6);
  });

  it("a note is a cell: Esc inside it selects it whole, Enter goes back in", () => {
    const editor = new Editor({
      extensions: [StarterKit, NoteNode, NotebookCells],
      content: {
        type: "doc",
        content: [
          p("a"),
          {
            type: "note",
            attrs: { title: "Lembrete", color: "azul" },
            content: [p("dentro")],
          },
          p("b"),
        ],
      },
    });
    const [pos] = cellPositions(editor.state.doc);
    expect(editor.state.doc.nodeAt(pos)?.attrs).toEqual({
      title: "Lembrete",
      color: "azul",
    });
    editor.commands.setTextSelection(pos + 3);
    key(editor, "Escape");
    expect((editor.state.selection as NodeSelection).node.type.name).toBe(
      "note",
    );
    key(editor, "Enter");
    expect(editor.state.selection.$from.parent.textContent).toBe("dentro");
  });

  it("a filed source keeps its attributes and is a cell that Enter leaves whole", () => {
    const attrs: SourceAttrs = {
      documentId: "d1",
      username: "ana",
      slug: "rua",
      title: "Rua",
      typeName: "article",
      author: "Ana",
      quote: "trecho",
      prefix: "um ",
      suffix: " lido",
    };
    const editor = new Editor({
      extensions: [StarterKit, SourceNode, NotebookCells],
      content: {
        type: "doc",
        content: [p("a"), { type: "source", attrs }, p("b")],
      },
    });
    const [pos] = cellPositions(editor.state.doc);
    expect(editor.state.doc.nodeAt(pos)?.attrs).toEqual(attrs);
    selectCell(editor, pos);
    key(editor, "Enter");
    expect(kinds(editor)).toEqual(["paragraph", "source", "paragraph"]);
    expect((editor.state.selection as NodeSelection).node.type.name).toBe(
      "source",
    );
  });
});

describe("code output", () => {
  it("opens empty on code only, and keeps what is there", () => {
    const editor = setup();
    const [first, subpage] = cellPositions(editor.state.doc);
    const output = () => editor.state.doc.nodeAt(first)?.attrs.output;
    expect(openOutput(editor, subpage)).toBe(false);
    expect(output()).toBeNull();
    openOutput(editor, first);
    expect(output()).toBe("");
    editor.view.dispatch(
      editor.state.tr.setNodeAttribute(first, "output", "79.0"),
    );
    openOutput(editor, first);
    expect(output()).toBe("79.0");
    // Its late focus must not outlive the test.
    editor.destroy();
  });

  it("travels with its code, in a move and through HTML", () => {
    const editor = setup();
    const [first] = cellPositions(editor.state.doc);
    editor.view.dispatch(
      editor.state.tr.setNodeAttribute(first, "output", "a\n<b>"),
    );
    selectCell(editor, first);
    moveBlock(editor, 1);
    editor.commands.setContent(editor.getHTML());
    const codes = editor
      .getJSON()
      .content?.filter((n) => n.type === "codeBlock")
      .map((n) => n.attrs?.output);
    expect(codes).toEqual(["a\n<b>", null]);
  });
});
