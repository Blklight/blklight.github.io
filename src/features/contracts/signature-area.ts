import { mergeAttributes, Node } from "@tiptap/core";

export const SIGNATURE_MODES = ["platform", "external", "handwritten"] as const;
export type SignatureMode = (typeof SIGNATURE_MODES)[number];

export interface SignatureAreaAttrs {
  mode: SignatureMode;
  /** Index in the contract's parties; null until the author picks one. */
  party: number | null;
}

/** The node's attributes with defaults, tolerant of old or partial JSON. */
export function signatureAreaAttrs(
  attrs: Record<string, unknown> | undefined,
): SignatureAreaAttrs {
  const mode = SIGNATURE_MODES.includes(attrs?.mode as SignatureMode)
    ? (attrs?.mode as SignatureMode)
    : "platform";
  const party = Number(attrs?.party);
  return {
    mode,
    party:
      attrs?.party !== null && Number.isInteger(party) && party >= 0
        ? party
        : null,
  };
}

/**
 * A signature area (contracts): a party's name and document over a textured
 * box, signed on the platform, outside (gov.br) or by hand on paper. An atom:
 * what it shows comes from the contract's fields, nothing is typed in it.
 * Shared by the editor (with a node view) and the reader's schema.
 */
export const SignatureAreaNode = Node.create({
  name: "signatureArea",
  group: "block",
  atom: true,
  draggable: true,
  selectable: true,

  addAttributes() {
    return {
      mode: {
        default: "platform",
        parseHTML: (el) => el.getAttribute("data-mode") ?? "platform",
        renderHTML: (attrs) => ({ "data-mode": attrs.mode }),
      },
      party: {
        default: null,
        parseHTML: (el) => {
          const value = el.getAttribute("data-party");
          return value === null ? null : Number(value);
        },
        renderHTML: (attrs) =>
          attrs.party === null ? {} : { "data-party": String(attrs.party) },
      },
    };
  },

  parseHTML() {
    return [{ tag: "div[data-signature-area]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, { "data-signature-area": "" }),
    ];
  },
});
