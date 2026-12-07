import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";

describe("restoring a draft", () => {
  it("stays out of the undo history", () => {
    const editor = new Editor({ extensions: [StarterKit] });
    editor
      .chain()
      .setMeta("addToHistory", false)
      .setContent("<p>draft</p>", { emitUpdate: false })
      .run();

    editor.commands.undo();

    expect(editor.getText()).toBe("draft");
    editor.destroy();
  });
});
