import { mergeAttributes, Node } from "@tiptap/core";

export const SIGNATURE_MODES = ["platform", "external", "handwritten"] as const;
export type SignatureMode = (typeof SIGNATURE_MODES)[number];

export interface SignatureAreaAttrs {
  mode: SignatureMode;
  /** The party's id; an index in drafts from before party ids; null until picked. */
  party: string | number | null;
  /** Typed in the area when no party is picked (e.g. a witness signing by hand). */
  label: string;
  name: string;
  document: string;
}

/** The node's attributes with defaults, tolerant of old or partial JSON. */
export function signatureAreaAttrs(
  attrs: Record<string, unknown> | undefined,
): SignatureAreaAttrs {
  const mode = SIGNATURE_MODES.includes(attrs?.mode as SignatureMode)
    ? (attrs?.mode as SignatureMode)
    : "platform";
  const raw = attrs?.party;
  const party =
    typeof raw === "string" && raw !== ""
      ? raw
      : typeof raw === "number" && Number.isInteger(raw) && raw >= 0
        ? raw
        : null;
  const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 200) : "");
  return {
    mode,
    party,
    label: text(attrs?.label),
    name: text(attrs?.name),
    document: text(attrs?.document),
  };
}

/**
 * A signature area (contracts): a party's name and document over a textured
 * box, signed on the platform, outside (gov.br) or by hand on paper. An atom:
 * with a party, what it shows comes from the contract's fields; without one
 * (outside or by hand), its label, name and document are typed in the area.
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
          if (value === null) return null;
          return /^\d+$/.test(value) ? Number(value) : value;
        },
        renderHTML: (attrs) =>
          attrs.party === null ? {} : { "data-party": String(attrs.party) },
      },
      ...Object.fromEntries(
        (["label", "name", "document"] as const).map((key) => [
          key,
          {
            default: "",
            parseHTML: (el: HTMLElement) =>
              el.getAttribute(`data-${key}`) ?? "",
            renderHTML: (attrs: Record<string, string>) =>
              attrs[key] ? { [`data-${key}`]: attrs[key] } : {},
          },
        ]),
      ),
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
