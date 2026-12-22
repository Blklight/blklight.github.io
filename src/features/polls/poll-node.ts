import { type Editor, Node } from "@tiptap/core";
import type { Node as PMNode } from "@tiptap/pm/model";
import { Plugin } from "@tiptap/pm/state";
import { insertTopLevel } from "@/lib/insert-top-level";

export const MAX_POLL_OPTIONS = 8;
export const QUESTION_MAX = 300;
export const OPTION_MAX = 120;

export interface PollOption {
  id: string;
  label: string;
}

export interface Poll {
  /** Votes are kept by document and this id. */
  id: string;
  question: string;
  options: PollOption[];
  /** Whether the reader may pick several options. */
  multiple: boolean;
  closed: boolean;
}

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.slice(0, max) : "";

/** The node's attributes with defaults, tolerant of partial JSON. */
export function pollAttrs(attrs: Record<string, unknown> | undefined): Poll {
  const options = Array.isArray(attrs?.options) ? attrs.options : [];
  return {
    id: text(attrs?.id, 64),
    question: text(attrs?.question, QUESTION_MAX),
    options: options.slice(0, MAX_POLL_OPTIONS).flatMap((o) => {
      const id = text(o?.id, 64);
      return id ? [{ id, label: text(o.label, OPTION_MAX) }] : [];
    }),
    multiple: attrs?.multiple === true,
    closed: attrs?.closed === true,
  };
}

export const writtenOptions = (poll: Poll) =>
  poll.options.filter((o) => o.label.trim());

/** What the API also asks before it counts a poll: a question and two written options. */
export const pollReady = (poll: Poll) =>
  !!poll.id && !!poll.question.trim() && writtenOptions(poll).length >= 2;

export const newPollId = () => Math.random().toString(36).slice(2, 12);

const emptyPoll = (): Poll => ({
  id: newPollId(),
  question: "",
  options: [
    { id: newPollId(), label: "" },
    { id: newPollId(), label: "" },
  ],
  multiple: false,
  closed: false,
});

function pollsOf(doc: PMNode) {
  const found: { pos: number; id: string }[] = [];
  doc.descendants((node, pos) => {
    if (node.type.name === PollNode.name)
      found.push({ pos, id: node.attrs.id });
  });
  return found;
}

const fromElement = (el: HTMLElement): Poll => {
  try {
    return pollAttrs(JSON.parse(el.getAttribute("data-poll") ?? ""));
  } catch {
    return emptyPoll();
  }
};

const attribute = <K extends keyof Poll>(key: K, value: Poll[K]) => ({
  default: value,
  rendered: false,
  parseHTML: (el: HTMLElement) => fromElement(el)[key],
});

/** A question to the reader, with its options, in an article's text. Shared by the editor and the reader's schema. */
export const PollNode = Node.create({
  name: "poll",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      id: attribute("id", ""),
      question: attribute("question", ""),
      options: attribute("options", []),
      multiple: attribute("multiple", false),
      closed: attribute("closed", false),
    };
  },

  parseHTML() {
    return [{ tag: "div[data-poll]" }];
  },

  renderHTML({ node }) {
    return ["div", { "data-poll": JSON.stringify(node.attrs) }];
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        // A copy is a poll of its own: with the same id, both would share the votes.
        appendTransaction: (transactions, before, { doc, tr }) => {
          if (!transactions.some((t) => t.docChanged)) return null;
          const polls = pollsOf(doc);
          if (new Set(polls.map((p) => p.id)).size === polls.length)
            return null;
          const kept = new Map(
            pollsOf(before.doc).map(({ id, pos }) => [
              id,
              transactions.reduce((at, t) => t.mapping.map(at), pos),
            ]),
          );
          const seen = new Set<string>();
          for (const { id, pos } of polls) {
            const original = polls.some(
              (p) => p.id === id && p.pos === kept.get(id),
            )
              ? kept.get(id) === pos
              : !seen.has(id);
            seen.add(id);
            if (!original) tr.setNodeAttribute(pos, "id", newPollId());
          }
          return tr.docChanged ? tr : null;
        },
      }),
    ];
  },
});

/** An empty poll where the author is, ready for the question to be typed. */
export function insertPoll(editor: Editor) {
  const { state, view } = editor;
  const { tr } = state;
  const poll = emptyPoll();
  insertTopLevel(tr, state.schema.nodes[PollNode.name].create(poll));
  view.dispatch(tr);
  // The block is drawn by React, after this.
  requestAnimationFrame(() =>
    view.dom
      .querySelector<HTMLElement>(`[data-poll="${poll.id}"] textarea`)
      ?.focus(),
  );
}
