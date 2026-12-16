import type { JSONContent } from "@tiptap/core";
import { titleIn } from "./link-text";
import type { SourceAttrs } from "./source-node";
import type { TreeNode } from "./tree-model";

const paragraph = (...content: JSONContent[]): JSONContent => ({
  type: "paragraph",
  content,
});
const text = (value: string, ...marks: JSONContent[]): JSONContent => ({
  type: "text",
  text: value,
  ...(marks.length ? { marks: marks as JSONContent["marks"] } : {}),
});

/**
 * A page's body with only the blocks an article has: a note becomes a quote with its title in bold, a source a quote
 * with a link to its document, code output its own block and image. Links to other pages become plain text and
 * subpages are left out, since readers cannot open them.
 */
export function toArticle(
  content: JSONContent,
  pages: TreeNode[],
  outputLabel: string,
): JSONContent {
  const one = (node: JSONContent): JSONContent[] => {
    const attrs = node.attrs ?? {};
    switch (node.type) {
      case "subpage":
        return [];
      case "pageLink": {
        const title = titleIn(pages, attrs.pageId);
        return title ? [text(title)] : [];
      }
      case "note": {
        const inner = many(node.content);
        const title = String(attrs.title ?? "").trim();
        return [
          {
            type: "blockquote",
            content: [
              ...(title ? [paragraph(text(title, { type: "bold" }))] : []),
              ...(inner.length ? inner : [{ type: "paragraph" }]),
            ],
          },
        ];
      }
      case "source": {
        const source = attrs as SourceAttrs;
        const href = `/${source.username}/${source.slug}`;
        return [
          {
            type: "blockquote",
            content: [
              paragraph(text(source.quote)),
              paragraph(
                text(`${source.author}, `),
                text(source.title, { type: "link", attrs: { href } }),
              ),
            ],
          },
        ];
      }
      case "codeBlock": {
        const { output, outputImage, ...own } = attrs;
        return [
          { ...node, attrs: own },
          ...(outputImage
            ? [{ type: "image", attrs: { src: outputImage, alt: outputLabel } }]
            : []),
          ...(output
            ? [
                {
                  type: "codeBlock",
                  attrs: {
                    caption: outputLabel,
                    lineNumbers: false,
                    error: own.error === true,
                  },
                  content: [text(output)],
                },
              ]
            : []),
        ];
      }
      default:
        return [node.content ? { ...node, content: many(node.content) } : node];
    }
  };
  const many = (nodes: JSONContent[] = []) => nodes.flatMap(one);
  const body = many(content.content);
  return { type: "doc", content: body.length ? body : [{ type: "paragraph" }] };
}
