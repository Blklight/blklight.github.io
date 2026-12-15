"use client";

import { TextSelection } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Highlighter,
  Italic,
  Link as LinkIcon,
  Plus,
  Strikethrough,
} from "lucide-react";
import { useTranslations } from "next-intl";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { type Block, type BlockGroup, INSERT_GROUPS } from "./editor-blocks";

export type { Block, BlockGroup, BlockId } from "./editor-blocks";
export {
  BOOK_INSERT_GROUPS,
  BOOK_TEXT_BLOCKS,
  CONTRACT_INSERT_GROUPS,
  CONTRACT_TEXT_BLOCKS,
  DATE_BLOCKS,
  INSERT_GROUPS,
  MEDIA_BLOCKS,
  NOTEBOOK_INSERT_GROUPS,
  SIGNATURE_BLOCKS,
  TEXT_BLOCKS,
} from "./editor-blocks";

import { EDITOR_MENU, menuRoom } from "./editor-menu";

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
type ShouldShow = NonNullable<ComponentProps<typeof BubbleMenu>["shouldShow"]>;

/** Only over selected text: a whole block selected (image, code cell) has nothing to format. */
const showOnText: ShouldShow = ({ editor, element, view, state, from, to }) =>
  state.selection instanceof TextSelection &&
  !state.selection.empty &&
  state.doc.textBetween(from, to).length > 0 &&
  editor.isEditable &&
  (view.hasFocus() || element.contains(document.activeElement));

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
      shouldShow={showOnText}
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
      <p className="w-52 px-2 py-1.5 text-muted-foreground">{t("none")}</p>
    );
  }
  const long = groups.flatMap((group) => group.blocks).length > 7;
  return (
    // Columns, not a grid: the arrow keys go down one and then the other.
    <div
      className={
        long ? "w-[25rem] max-w-full columns-2 gap-2" : "w-52 max-w-full"
      }
    >
      {groups.map((group) => (
        <div key={group.id} className="flex break-inside-avoid flex-col pb-2">
          <p className="px-2 pb-1 font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">
            {t(`groups.${group.id}`)}
          </p>
          {group.blocks.map((block) => (
            <button
              key={block.id}
              ref={(el) => {
                if (selected === block)
                  el?.scrollIntoView({ block: "nearest" });
              }}
              type="button"
              aria-current={selected === block ? "true" : undefined}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onPick(block)}
              className={cn(
                "flex items-center gap-3 rounded-xs px-2 py-1.5 text-left outline-none hover:bg-secondary focus-visible:bg-secondary [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground",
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
  const [room, setRoom] = useState({ below: true, maxHeight: 0 });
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
          setRoom(menuRoom(event.currentTarget.getBoundingClientRect()));
          setOpen((value) => !value);
        }}
        className={cn(
          "absolute right-2 top-0 -translate-y-1/2 size-7 inline-flex items-center justify-center rounded-xs text-muted-foreground transition-colors hover:bg-foreground hover:text-background outline-none focus-visible:ring-2 focus-visible:ring-foreground",
          open && "bg-foreground text-background",
        )}
      >
        <Plus className="size-4" />
      </button>
      {open && (
        <div
          className={cn(
            EDITOR_MENU,
            "absolute -left-9 w-max max-w-[calc(100vw-1rem)] overflow-y-auto",
            room.below ? "top-5" : "bottom-5",
          )}
          style={{ maxHeight: room.maxHeight }}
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
