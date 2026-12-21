import { type Content, Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { afterEach, describe, expect, it } from "vitest";
import { appendSection } from "@/features/project/append-section";
import { PROJECT_NODES } from "@/features/project/project-nodes";

let editor: Editor;
const types = () => editor.getJSON().content?.map((n) => n.type);
const make = (content: Content) => {
  editor = new Editor({ extensions: [StarterKit, ...PROJECT_NODES], content });
};

afterEach(() => editor.destroy());

describe("appendSection", () => {
  it("takes the place of the empty line at the end", () => {
    make({
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "Texto" }] },
        { type: "paragraph" },
      ],
    });
    appendSection(editor);
    expect(types()).toEqual(["paragraph", "plate", "paragraph"]);
    expect(editor.getJSON().content?.[1].attrs?.title).toBe("");
  });

  it("keeps a last line that has text", () => {
    make({
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "Fim" }] },
      ],
    });
    appendSection(editor);
    expect(types()).toEqual(["paragraph", "plate", "paragraph"]);
    expect(editor.getText()).toContain("Fim");
  });
});
