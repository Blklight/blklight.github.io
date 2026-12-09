"use client";

import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Asterisk,
  Bold,
  CalendarDays,
  CalendarRange,
  Code,
  FileCode2,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Heading5,
  Heading6,
  Highlighter,
  ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  PenLine,
  Pilcrow,
  Plus,
  Quote,
  Signature,
  Stamp,
  Strikethrough,
} from "lucide-react";
import { type Messages, useTranslations } from "next-intl";
import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useImageInsertStore } from "@/components/escrever/image-insert";
import { cn } from "@/lib/utils";

const PANEL =
  "flex items-center gap-0.5 rounded-md border-2 border-foreground bg-popover text-popover-foreground p-1 shadow-[0_8px_24px_-12px_rgb(0_0_0/0.45)]";

function MenuButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      // Keep the text selection: a mousedown on the button would blur the editor.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        "size-8 inline-flex items-center justify-center rounded-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-foreground [&_svg]:size-4",
        active
          ? "bg-foreground text-background"
          : "text-muted-foreground hover:text-foreground hover:bg-secondary",
      )}
    >
      {children}
    </button>
  );
}

const Divider = () => (
  <span aria-hidden className="mx-0.5 h-5 w-px bg-border" />
);

/** Appears over selected text: inline formatting, link, and alignment. */
export function EditorBubbleMenu({
  editor,
  onShowLinkModal,
  variant = "document",
}: {
  editor: Editor;
  onShowLinkModal: () => void;
  /** A book page keeps bold, italic and link: the book sets the rest. */
  variant?: "document" | "book";
}) {
  const book = variant === "book";
  const t = useTranslations("format");
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      strike: e.isActive("strike"),
      highlight: e.isActive("highlight"),
      code: e.isActive("code"),
      link: e.isActive("link"),
      left: e.isActive({ textAlign: "left" }),
      center: e.isActive({ textAlign: "center" }),
      right: e.isActive({ textAlign: "right" }),
    }),
  });
  const run = () => editor.chain().focus();

  return (
    <BubbleMenu
      editor={editor}
      appendTo={() => document.body}
      options={{ strategy: "fixed" }}
      className={cn(PANEL, "z-[60]")}
    >
      <MenuButton
        label={t("bold")}
        active={state.bold}
        onClick={() => run().toggleBold().run()}
      >
        <Bold />
      </MenuButton>
      <MenuButton
        label={t("italic")}
        active={state.italic}
        onClick={() => run().toggleItalic().run()}
      >
        <Italic />
      </MenuButton>
      {!book && (
        <>
          <MenuButton
            label={t("strike")}
            active={state.strike}
            onClick={() => run().toggleStrike().run()}
          >
            <Strikethrough />
          </MenuButton>
          <MenuButton
            label={t("highlight")}
            active={state.highlight}
            onClick={() => run().toggleHighlight().run()}
          >
            <Highlighter />
          </MenuButton>
          <MenuButton
            label={t("code")}
            active={state.code}
            onClick={() => run().toggleCode().run()}
          >
            <Code />
          </MenuButton>
        </>
      )}
      <MenuButton
        label={t("link")}
        active={state.link}
        onClick={onShowLinkModal}
      >
        <LinkIcon />
      </MenuButton>
      {!book && (
        <>
          <Divider />
          <MenuButton
            label={t("alignLeft")}
            active={state.left}
            onClick={() => run().setTextAlign("left").run()}
          >
            <AlignLeft />
          </MenuButton>
          <MenuButton
            label={t("alignCenter")}
            active={state.center}
            onClick={() => run().setTextAlign("center").run()}
          >
            <AlignCenter />
          </MenuButton>
          <MenuButton
            label={t("alignRight")}
            active={state.right}
            onClick={() => run().setTextAlign("right").run()}
          >
            <AlignRight />
          </MenuButton>
        </>
      )}
    </BubbleMenu>
  );
}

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
      <span aria-hidden className="font-serif text-sm font-bold leading-none">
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

/** Grouped block list (the "+" panel and the "/" menu). */
export function InsertMenuList({
  groups,
  selected,
  onPick,
}: {
  groups: BlockGroup[];
  /** Highlighted block (keyboard navigation in the "/" menu). */
  selected?: Block;
  onPick: (block: Block) => void;
}) {
  const t = useTranslations("blocks");
  if (groups.length === 0) {
    return (
      <p className="px-2 py-1.5 text-sm text-muted-foreground">{t("none")}</p>
    );
  }
  return (
    <div className="flex flex-col">
      {groups.map((group) => (
        <div key={group.id} className="flex flex-col py-1 first:pt-0 last:pb-0">
          <p className="px-2 pb-1 font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">
            {t(`groups.${group.id}`)}
          </p>
          {group.blocks.map((block) => (
            <button
              key={block.id}
              type="button"
              aria-current={selected === block ? "true" : undefined}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onPick(block)}
              className={cn(
                "flex items-center gap-3 rounded-sm px-2 py-1.5 text-left text-sm outline-none hover:bg-secondary focus-visible:bg-secondary [&_svg]:size-4 [&_svg]:text-muted-foreground",
                selected === block && "bg-secondary",
              )}
            >
              {block.icon}
              {t(`items.${block.id}`)}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * "+" on an empty line: opens the grouped insert menu (same as typing "/"). Rendered inside the
 * editor wrapper (position: relative) and placed from the line's coordinates,
 * so it scrolls with the text instead of floating over the viewport.
 */
export function EditorBlockMenu({
  editor,
  groups = INSERT_GROUPS,
}: {
  editor: Editor;
  groups?: BlockGroup[];
}) {
  const t = useTranslations("blocks");
  const [open, setOpen] = useState(false);
  // Open upward when the line is too close to the bottom of the screen.
  const [upward, setUpward] = useState(false);
  const [spot, setSpot] = useState<{ top: number; left: number } | null>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const line = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const { empty, $from } = e.state.selection;
      const blank =
        e.isEditable &&
        empty &&
        $from.parent.type.name === "paragraph" &&
        $from.parent.content.size === 0;
      return blank ? $from.pos : null;
    },
  });

  useLayoutEffect(() => {
    const place = () => {
      const box = anchorRef.current?.offsetParent?.getBoundingClientRect();
      if (line === null || !box) {
        setSpot(null);
        return;
      }
      const coords = editor.view.coordsAtPos(line);
      setSpot({
        top: coords.top - box.top + (coords.bottom - coords.top) / 2,
        left: coords.left - box.left,
      });
    };
    place();
    // Layout can shift without a transaction (fonts, images, design changes).
    const observer = new ResizeObserver(place);
    observer.observe(editor.view.dom);
    window.addEventListener("resize", place);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [editor, line]);

  useEffect(() => {
    if (line === null) setOpen(false);
  }, [line]);

  return (
    // Zero-size anchor on the line's start: opening the panel never moves the "+".
    <div
      ref={anchorRef}
      className="absolute z-20 size-0"
      style={{
        top: spot?.top ?? 0,
        left: spot?.left ?? 0,
        visibility: spot === null ? "hidden" : "visible",
      }}
    >
      <button
        type="button"
        aria-label={t("insert")}
        title={t("insertHint")}
        aria-expanded={open}
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setUpward(window.innerHeight - rect.bottom < 360);
          setOpen((value) => !value);
        }}
        className={cn(
          "absolute right-2 top-0 -translate-y-1/2 size-7 inline-flex items-center justify-center rounded-xs border-2 border-foreground bg-background text-foreground transition-[background-color,color] hover:bg-foreground hover:text-background outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2",
          open && "bg-foreground text-background",
        )}
      >
        <Plus className="size-4" />
      </button>
      {open && (
        <div
          className={cn(
            PANEL,
            "absolute -left-9 flex-col items-stretch w-56 max-h-80 overflow-y-auto p-1.5 gap-0",
            upward ? "bottom-5" : "top-5",
          )}
        >
          <InsertMenuList
            groups={groups}
            onPick={(block) => {
              block.run(editor);
              setOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
}
