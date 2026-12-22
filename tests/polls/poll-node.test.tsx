import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Editor } from "@tiptap/core";
import { EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PollWithView } from "@/components/escrever/editor/poll-in-text";
import { PollScope } from "@/components/polls/poll-block";
import { QueryProvider } from "@/components/query-provider";
import { documentParts } from "@/features/documents/document-read";
import * as api from "@/features/polls/api";
import { insertPoll, PollNode } from "@/features/polls/poll-node";
import { getQueryClient } from "@/lib/query-client";
import { useAuthStore } from "@/store/useAuthStore";
import { renderWithIntl } from "../utils/render";

vi.mock("@/features/polls/api");

const POLL = {
  id: "p",
  question: "Qual?",
  options: [
    { id: "a", label: "React" },
    { id: "b", label: "Vue" },
  ],
  multiple: false,
  closed: false,
};
const node = (attrs: object = POLL) => ({ type: "poll", attrs });
const paragraph = (text: string) => ({
  type: "paragraph",
  content: [{ type: "text", text }],
});
const doc = (...content: object[]) => ({ type: "doc", content });
const editorWith = (content: object, extension = PollNode) =>
  new Editor({ extensions: [StarterKit, extension], content });
const ids = (editor: Editor) =>
  editor
    .getJSON()
    .content?.filter((n) => n.type === "poll")
    .map((n) => n.attrs?.id);

describe("documentParts", () => {
  it("gives the reader finished polls only, once each", () => {
    const parts = documentParts(
      doc(
        paragraph("a"),
        node(),
        node({ ...POLL, id: "q", question: "" }),
        node({ ...POLL, id: "r", options: [POLL.options[0], { id: "z" }] }),
        { type: "poll" },
        node(),
        paragraph("b"),
      ),
    );
    expect(parts.map((p) => p.kind)).toEqual(["html", "poll", "html"]);
    expect(parts[1]).toEqual({ kind: "poll", poll: POLL });
  });
});

describe("PollNode", () => {
  it("survives the clipboard's HTML", () => {
    const editor = editorWith(doc(node()));
    const copy = editorWith(doc(paragraph("x")));
    copy.commands.setContent(editor.getHTML());
    expect(copy.getJSON().content?.[0].attrs).toEqual(POLL);
  });

  it("gives a copy its own id, even pasted before the original", () => {
    const editor = editorWith(doc(paragraph("x"), node(), paragraph("y")));
    editor.commands.insertContentAt(0, node());
    const [copy, original] = ids(editor) ?? [];
    expect(original).toBe("p");
    expect(copy).toBeTruthy();
    expect(copy).not.toBe("p");
  });

  it("goes under the document when the author is inside a list", () => {
    const editor = editorWith(
      doc({
        type: "bulletList",
        content: [{ type: "listItem", content: [paragraph("item")] }],
      }),
    );
    editor.commands.setTextSelection(4);
    insertPoll(editor);
    expect(
      editor
        .getJSON()
        .content?.map((n) => n.type)
        .slice(0, 2),
    ).toEqual(["bulletList", "poll"]);
  });
});

describe("the poll in the editor", () => {
  beforeEach(() => {
    getQueryClient().clear();
    useAuthStore.setState({ isAuthenticated: true });
    vi.mocked(api.getPolls).mockResolvedValue([]);
  });
  const show = (attrs: object) => {
    const editor = editorWith(doc(node(attrs)), PollWithView);
    renderWithIntl(
      <QueryProvider>
        <PollScope documentId="d">
          <EditorContent editor={editor} />
        </PollScope>
      </QueryProvider>,
    );
    return () => editor.getJSON().content?.[0].attrs;
  };

  it("is written in the block, and says while readers cannot see it", async () => {
    const attrs = show({ ...POLL, question: "" });
    expect(await screen.findByText(/só vê a enquete/i)).toBeVisible();
    fireEvent.change(screen.getByLabelText("Pergunta"), {
      target: { value: "Qual\nusa?" },
    });
    await userEvent.click(screen.getByRole("button", { name: "Opção" }));
    fireEvent.change(await screen.findByLabelText("Opção 3"), {
      target: { value: "Svelte" },
    });
    await userEvent.click(screen.getByRole("radio", { name: "Várias" }));
    await userEvent.click(
      screen.getByRole("button", { name: "Remover opção 1" }),
    );
    await userEvent.click(screen.getByRole("button", { name: "Encerrar" }));
    expect(attrs()).toMatchObject({
      id: "p",
      question: "Qual usa?",
      options: [{ id: "b", label: "Vue" }, { label: "Svelte" }],
      multiple: true,
      closed: true,
    });
    expect(screen.queryByText(/só vê a enquete/i)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Reabrir" }));
    expect(attrs()).toMatchObject({ closed: false });
  });

  it("warns about votes already given and locks the kind", async () => {
    vi.mocked(api.getPolls).mockResolvedValue([
      { pollId: "p", closed: false, totalVotes: 3, myVote: [], counts: {} },
    ]);
    show(POLL);
    await waitFor(() => expect(screen.getByText(/3 votos/)).toBeVisible());
    expect(screen.getByRole("radio", { name: "Várias" })).toBeDisabled();
  });
});
