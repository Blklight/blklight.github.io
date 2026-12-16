"use client";

import { Extension, type Range } from "@tiptap/core";
import type { Editor } from "@tiptap/react";
import Suggestion, { type SuggestionProps } from "@tiptap/suggestion";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { MESSAGES } from "@/i18n/active-messages";
import type ptBr from "@/i18n/messages/pt-br.json";
import { foldText } from "@/lib/fold-text";
import { cn } from "@/lib/utils";
import { arrowTarget, EDITOR_MENU, MENU_WIDTH, menuRoom } from "./editor-menu";
import {
  type Block,
  type BlockGroup,
  INSERT_GROUPS,
  InsertMenuList,
} from "./editor-toolbar";

// The suggestion plugin runs outside React, so it matches the query against
// every locale's names: "/titulo" and "/heading" both find the headings.
const NAMES = Object.values(MESSAGES).map((m) => m.blocks);
const matches = (q: string, pick: (blocks: typeof ptBr.blocks) => string) =>
  NAMES.some((blocks) => foldText(pick(blocks)).includes(q));

/** Groups whose blocks match the typed query (accent- and case-insensitive). */
export function filterGroups(
  query: string,
  groups: BlockGroup[] = INSERT_GROUPS,
): BlockGroup[] {
  const q = foldText(query.trim());
  return groups
    .map((group) => ({
      ...group,
      blocks: group.blocks.filter(
        (block) =>
          matches(q, (b) => b.items[block.id]) ||
          matches(q, (b) => b.groups[group.id]),
      ),
    }))
    .filter((group) => group.blocks.length > 0);
}

interface MenuState {
  groups: BlockGroup[];
  index: number;
  rect: DOMRect | null;
  pick: ((block: Block) => void) | null;
}

const CLOSED: MenuState = { groups: [], index: 0, rect: null, pick: null };

// The suggestion plugin lives outside React: it writes here, <SlashMenu> reads.
let state = CLOSED;
const listeners = new Set<() => void>();
const setState = (next: MenuState) => {
  state = next;
  for (const listener of listeners) listener();
};
/** The open menu, for the arrow keys to read how it is laid out. */
let menuElement: HTMLDivElement | null = null;
const flat = () => state.groups.flatMap((group) => group.blocks);

const open = (props: SuggestionProps<Block>, groups: BlockGroup[], index = 0) =>
  setState({
    groups: filterGroups(props.query, groups),
    index,
    rect: props.clientRect?.() ?? null,
    pick: (block) => props.command(block as never),
  });

/** "/" on a line opens the insert menu; typing filters it, arrows and Enter pick. */
export const SlashCommand = Extension.create({
  name: "slashCommand",
  // Above the default keymaps, so Enter and arrows reach the menu first.
  priority: 1000,

  addOptions() {
    return { groups: INSERT_GROUPS };
  },

  addProseMirrorPlugins() {
    const { groups } = this.options;
    return [
      Suggestion<Block, Block>({
        editor: this.editor,
        char: "/",
        items: ({ query }) =>
          filterGroups(query, groups).flatMap((g) => g.blocks),
        command: ({
          editor,
          range,
          props: block,
        }: {
          editor: Editor;
          range: Range;
          props: Block;
        }) => {
          editor.chain().focus().deleteRange(range).run();
          block.run(editor);
        },
        render: () => ({
          onStart: (props) => open(props, groups),
          onUpdate: (props) => open(props, groups, 0),
          onKeyDown: ({ event }) => {
            const blocks = flat();
            if (blocks.length === 0) return false;
            if (/^Arrow(Up|Down|Left|Right)$/.test(event.key)) {
              const items = [
                ...(menuElement?.querySelectorAll("button") ?? []),
              ];
              if (items.length !== blocks.length) return true;
              setState({
                ...state,
                index: arrowTarget(
                  event.key,
                  state.index,
                  items.map((item) => item.getBoundingClientRect()),
                ),
              });
              return true;
            }
            if (event.key === "Enter") {
              state.pick?.(blocks[state.index]);
              return true;
            }
            if (event.key === "Escape") {
              setState(CLOSED);
              return true;
            }
            return false;
          },
          onExit: () => setState(CLOSED),
        }),
      }),
    ];
  },
});

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Floating menu for the "/" command, placed under the caret. */
export function SlashMenu() {
  const t = useTranslations("blocks");
  const menu = useSyncExternalStore(
    subscribe,
    () => state,
    () => CLOSED,
  );
  if (!menu.rect || !menu.pick) return null;
  const pick = menu.pick;
  const { below, maxHeight } = menuRoom(menu.rect);
  return (
    <div
      ref={(el) => {
        menuElement = el;
      }}
      data-editor-menu=""
      role="listbox"
      aria-label={t("insert")}
      className={cn(
        EDITOR_MENU,
        "fixed z-50 max-w-[calc(100vw-1rem)] overflow-y-auto",
      )}
      style={{
        maxHeight,
        left: Math.max(
          8,
          Math.min(menu.rect.left, window.innerWidth - MENU_WIDTH - 8),
        ),
        ...(below
          ? { top: menu.rect.bottom + 6 }
          : { bottom: window.innerHeight - menu.rect.top + 6 }),
      }}
    >
      <InsertMenuList
        groups={menu.groups}
        selected={flat()[menu.index]}
        onPick={pick}
      />
    </div>
  );
}
