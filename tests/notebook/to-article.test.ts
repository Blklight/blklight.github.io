import { getSchema, type JSONContent } from "@tiptap/core";
import Image from "@tiptap/extension-image";
import { Node } from "@tiptap/pm/model";
import StarterKit from "@tiptap/starter-kit";
import { describe, expect, it } from "vitest";
import { CodeBlockNode } from "@/features/documents/code-block-node";
import { toArticle } from "@/features/notebook/to-article";

// An article's blocks only: anything of the notebook left in the body fails to load.
const schema = getSchema([
  StarterKit.configure({ codeBlock: false }),
  CodeBlockNode,
  Image,
]);
const p = (...content: JSONContent[]) => ({ type: "paragraph", content });
const t = (text: string) => ({ type: "text", text });
const convert = (...content: JSONContent[]) => {
  const body = toArticle(
    { type: "doc", content },
    [{ id: "a", title: "Método", parentId: null }],
    "Saída",
  );
  Node.fromJSON(schema, body).check();
  return body.content ?? [];
};

describe("turning a page into an article", () => {
  it("keeps a linked page's title as text, and drops what readers cannot open", () => {
    expect(
      convert(
        p(
          t("ver "),
          { type: "pageLink", attrs: { pageId: "a" } },
          { type: "pageLink", attrs: { pageId: "gone" } },
        ),
        { type: "subpage", attrs: { pageId: "a" } },
      ),
    ).toEqual([p(t("ver "), t("Método"))]);
  });

  it("makes quotes of notes and sources, the source linked to its document", () => {
    const [note, source] = convert(
      { type: "note", attrs: { title: "Ideia" }, content: [p(t("texto"))] },
      {
        type: "source",
        attrs: {
          username: "ana",
          slug: "rua",
          title: "Rua",
          author: "Ana",
          quote: "trecho",
        },
      },
    );
    expect(note.type).toBe("blockquote");
    expect(note.content?.map((n) => n.content?.[0].text)).toEqual([
      "Ideia",
      "texto",
    ]);
    expect(source.content?.[1].content?.[1]).toMatchObject({
      text: "Rua",
      marks: [{ type: "link", attrs: { href: "/ana/rua" } }],
    });
  });

  it("gives code output its own blocks, also inside a note", () => {
    const code = {
      type: "codeBlock",
      attrs: { language: "python", output: "79.0", outputImage: "/x.png" },
      content: [t("media()")],
    };
    const [note] = convert({ type: "note", attrs: {}, content: [code] });
    expect(note.content?.map((n) => n.type)).toEqual([
      "codeBlock",
      "image",
      "codeBlock",
    ]);
    expect(note.content?.[0].attrs).toEqual({ language: "python" });
    expect(note.content?.[2].content?.[0].text).toBe("79.0");
  });

  it("turns an empty page into an empty article", () => {
    expect(convert({ type: "subpage", attrs: {} })).toEqual([
      { type: "paragraph" },
    ]);
  });
});
