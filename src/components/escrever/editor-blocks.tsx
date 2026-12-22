import type { Editor } from "@tiptap/react";
import {
  Asterisk,
  CalendarDays,
  CalendarRange,
  ChartBarBig,
  FileCode2,
  FileText,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  ImageIcon,
  List,
  ListOrdered,
  Minus,
  PenLine,
  Pilcrow,
  Quote,
  Signature,
  Stamp,
  StickyNote,
} from "lucide-react";
import type { Messages } from "next-intl";
import type { ReactNode } from "react";
import { useImageInsertStore } from "@/components/escrever/image-insert";
import { insertPoll } from "@/features/polls/poll-node";

export type BlockId = keyof Messages["blocks"]["items"];

export interface Block {
  /** Text in `blocks.items.<id>`. */
  id: BlockId;
  icon: ReactNode;
  run: (editor: Editor) => void;
  /** Whether the block is the current one (text blocks only). */
  isActive?: (editor: Editor) => boolean;
}

/** Text blocks: they live in the paper's top bar. */
export const TEXT_BLOCKS: Block[] = [
  {
    id: "paragraph",
    icon: <Pilcrow />,
    run: (e) => e.chain().focus().setParagraph().run(),
    isActive: (e) => e.isActive("paragraph"),
  },
  {
    id: "heading1",
    icon: <Heading1 />,
    run: (e) => e.chain().focus().toggleHeading({ level: 1 }).run(),
    isActive: (e) => e.isActive("heading", { level: 1 }),
  },
  {
    id: "heading2",
    icon: <Heading2 />,
    run: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
    isActive: (e) => e.isActive("heading", { level: 2 }),
  },
  {
    id: "heading3",
    icon: <Heading3 />,
    run: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(),
    isActive: (e) => e.isActive("heading", { level: 3 }),
  },
  ...([4, 5, 6] as const).map(
    (level): Block => ({
      id: `heading${level}`,
      icon: [<Heading4 key={4} />, <Heading5 key={5} />, <Heading6 key={6} />][
        level - 4
      ],
      run: (e) => e.chain().focus().toggleHeading({ level }).run(),
      isActive: (e) => e.isActive("heading", { level }),
    }),
  ),
  {
    id: "bulletList",
    icon: <List />,
    run: (e) => e.chain().focus().toggleBulletList().run(),
    isActive: (e) => e.isActive("bulletList"),
  },
  {
    id: "orderedList",
    icon: <ListOrdered />,
    run: (e) =>
      e.isActive("orderedList", { type: "I" })
        ? e
            .chain()
            .focus()
            .updateAttributes("orderedList", { type: null })
            .run()
        : e.chain().focus().toggleOrderedList().run(),
    isActive: (e) =>
      e.isActive("orderedList") && !e.isActive("orderedList", { type: "I" }),
  },
  {
    id: "romanList",
    icon: (
      <span
        aria-hidden
        className="w-4 shrink-0 text-center font-serif text-sm font-bold leading-none"
      >
        I.
      </span>
    ),
    // Already a numbered list: only switch the numbering (clauses I, II, III).
    run: (e) =>
      e.isActive("orderedList")
        ? e
            .chain()
            .focus()
            .updateAttributes("orderedList", {
              type: e.isActive("orderedList", { type: "I" }) ? null : "I",
            })
            .run()
        : e
            .chain()
            .focus()
            .toggleOrderedList()
            .updateAttributes("orderedList", { type: "I" })
            .run(),
    isActive: (e) => e.isActive("orderedList", { type: "I" }),
  },
  {
    id: "blockquote",
    icon: <Quote />,
    run: (e) => e.chain().focus().toggleBlockquote().run(),
    isActive: (e) => e.isActive("blockquote"),
  },
  {
    id: "codeBlock",
    icon: <FileCode2 />,
    run: (e) => e.chain().focus().toggleCodeBlock().run(),
    isActive: (e) => e.isActive("codeBlock"),
  },
];

/** Media and special elements: the "+" on an empty line inserts these. */
export const MEDIA_BLOCKS: Block[] = [
  {
    id: "image",
    icon: <ImageIcon />,
    run: (e) => useImageInsertStore.getState().open(e),
  },
  {
    id: "rule",
    icon: <Minus />,
    run: (e) => e.chain().focus().setHorizontalRule().run(),
  },
];

const longDate = () =>
  new Intl.DateTimeFormat(document.documentElement.lang || undefined, {
    dateStyle: "long",
  }).format(new Date());

/** Dates for documents to fill in or sign (contracts): a blank to write by hand, or today in full. */
export const DATE_BLOCKS: Block[] = [
  {
    id: "dateBlank",
    icon: <CalendarRange />,
    run: (e) => e.chain().focus().insertContent("__/__/____").run(),
  },
  {
    id: "dateLong",
    icon: <CalendarDays />,
    run: (e) => e.chain().focus().insertContent(longDate()).run(),
  },
];

/** A book's scene break: the same rule, set as * * * on the page. */
const DIVIDER: Block = {
  id: "divider",
  icon: <Asterisk />,
  run: (e) => e.chain().focus().setHorizontalRule().run(),
};

export interface BlockGroup {
  /** Text in `blocks.groups.<id>`. */
  id: keyof Messages["blocks"]["groups"];
  blocks: Block[];
}

const byId = (id: BlockId) =>
  [...TEXT_BLOCKS, ...MEDIA_BLOCKS, ...DATE_BLOCKS, DIVIDER].find(
    (block) => block.id === id,
  ) as Block;

/** Everything that can be inserted, grouped: shared by "/" and the "+". */
export const INSERT_GROUPS: BlockGroup[] = [
  {
    id: "text",
    blocks: (
      [
        "paragraph",
        "heading1",
        "heading2",
        "heading3",
        "heading4",
        "heading5",
        "heading6",
      ] as const
    ).map(byId),
  },
  {
    id: "lists",
    blocks: (["bulletList", "orderedList", "romanList"] as const).map(byId),
  },
  {
    id: "blocks",
    blocks: (["blockquote", "codeBlock", "rule"] as const).map(byId),
  },
  { id: "media", blocks: (["image"] as const).map(byId) },
  { id: "dates", blocks: DATE_BLOCKS },
];

const POLL_BLOCK: Block = {
  id: "poll",
  icon: <ChartBarBig />,
  run: insertPoll,
};

/** An article's blocks: the document's, plus a poll. */
export const ARTICLE_INSERT_GROUPS: BlockGroup[] = INSERT_GROUPS.map((group) =>
  group.id === "blocks"
    ? { ...group, blocks: [...group.blocks, POLL_BLOCK] }
    : group,
);

const noCode = (block: Block) => block.id !== "codeBlock";

const signatureArea =
  (mode: "platform" | "external" | "handwritten") => (e: Editor) =>
    e
      .chain()
      .focus()
      .insertContent({ type: "signatureArea", attrs: { mode } })
      .run();

/** A contract's signature areas, one per way of signing. */
export const SIGNATURE_BLOCKS: Block[] = [
  { id: "signPlatform", icon: <Signature />, run: signatureArea("platform") },
  { id: "signExternal", icon: <Stamp />, run: signatureArea("external") },
  {
    id: "signHandwritten",
    icon: <PenLine />,
    run: signatureArea("handwritten"),
  },
];

/** A contract's blocks: the document's without code, plus the signature areas. */
export const CONTRACT_INSERT_GROUPS: BlockGroup[] = [
  ...INSERT_GROUPS.map((group) => ({
    ...group,
    blocks: group.blocks.filter(noCode),
  })),
  { id: "signatures", blocks: SIGNATURE_BLOCKS },
];
export const CONTRACT_TEXT_BLOCKS: Block[] = TEXT_BLOCKS.filter(noCode);

/** A book page's blocks: no lists, code or top-level heading (the section title is it). */
export const BOOK_INSERT_GROUPS: BlockGroup[] = [
  {
    id: "text",
    blocks: (["paragraph", "heading2", "heading3"] as const).map(byId),
  },
  { id: "blocks", blocks: (["blockquote", "divider"] as const).map(byId) },
  { id: "media", blocks: (["image"] as const).map(byId) },
];

/** What a book block can turn into from its handle. */
export const BOOK_TEXT_BLOCKS: Block[] = (
  ["paragraph", "heading2", "heading3", "blockquote"] as const
).map(byId);

/** A child page of the open notebook page, as a card. The notebook page sets how it is created. */
const SUBPAGE_BLOCK: Block = {
  id: "subpage",
  icon: <FileText />,
  run: (e) => {
    const create = e.storage.subpage?.create;
    if (!create) return;
    void create().then((pageId) => {
      if (pageId)
        e.chain()
          .focus()
          .insertContent({ type: "subpage", attrs: { pageId } })
          .run();
    });
  },
};

/** A note of one's own, in yellow paper; the color changes in the cell menu. */
const NOTE_BLOCK: Block = {
  id: "note",
  icon: <StickyNote />,
  run: (e) =>
    e
      .chain()
      .focus()
      .insertContent({
        type: "note",
        attrs: { color: "amarelo" },
        content: [{ type: "paragraph" }],
      })
      .run(),
};

/** A notebook page's blocks: the document's, plus a note and a subpage. */
export const NOTEBOOK_INSERT_GROUPS: BlockGroup[] = INSERT_GROUPS.map(
  (group) =>
    group.id === "blocks"
      ? { ...group, blocks: [...group.blocks, NOTE_BLOCK, SUBPAGE_BLOCK] }
      : group,
);
