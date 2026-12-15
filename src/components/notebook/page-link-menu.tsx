"use client";

import { Extension } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import Suggestion, { type SuggestionProps } from "@tiptap/suggestion";
import { FileText, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { linkChoices, titleIn } from "@/features/notebook/link-text";
import {
  createPageLink,
  findPageLinkMatch,
  insertPageLink,
} from "@/features/notebook/page-link-node";
import type { TreeNode } from "@/features/notebook/tree-model";
import { cn } from "@/lib/utils";

/** A page to link, or the title of one to create. */
type Choice = TreeNode | { create: string };

interface MenuState {
  choices: Choice[];
  pages: TreeNode[];
  index: number;
  rect: DOMRect | null;
  pick: ((choice: Choice) => void) | null;
}

const CLOSED: MenuState = {
  choices: [],
  pages: [],
  index: 0,
  rect: null,
  pick: null,
};

// The suggestion plugin lives outside React: it writes here, <PageLinkMenu> reads.
let state = CLOSED;
const listeners = new Set<() => void>();
const setState = (next: MenuState) => {
  state = next;
  for (const listener of listeners) listener();
};

const open = (props: SuggestionProps<Choice>) => {
  const { pages, currentId } = props.editor.storage.pageLink;
  const found = linkChoices(pages, props.query, currentId);
  setState({
    choices: [
      ...found.pages,
      ...(found.create ? [{ create: found.create }] : []),
    ],
    pages,
    index: 0,
    rect: props.clientRect?.() ?? null,
    pick: (choice) => props.command(choice),
  });
};

/** `[[` lists the notebook's pages; typing filters, Enter links, and a name that no page has creates one. */
export const PageLinkSuggestion = Extension.create({
  name: "pageLinkSuggestion",
  // Above the default keymaps and the cell keys, so Enter and arrows reach the menu first.
  priority: 1000,
  addProseMirrorPlugins() {
    return [
      Suggestion<Choice, Choice>({
        pluginKey: new PluginKey("pageLinkSuggestion"),
        editor: this.editor,
        char: "[[",
        findSuggestionMatch: findPageLinkMatch,
        allow: ({ state: s, range }) =>
          !s.doc.resolve(range.from).parent.type.spec.code,
        items: () => [],
        command: ({ editor, range, props }) => {
          if ("create" in props)
            void createPageLink(editor, range, props.create).catch(() => {});
          else insertPageLink(editor, range, props.id);
        },
        render: () => ({
          onStart: open,
          onUpdate: open,
          onKeyDown: ({ event }) => {
            const { choices, index } = state;
            if (choices.length === 0) return false;
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              const step = event.key === "ArrowDown" ? 1 : -1;
              setState({
                ...state,
                index: (index + step + choices.length) % choices.length,
              });
              return true;
            }
            if (event.key === "Enter") {
              state.pick?.(choices[index]);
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

/** Floating list for `[[`, placed under the caret. */
export function PageLinkMenu() {
  const t = useTranslations("notebook.link");
  const menu = useSyncExternalStore(
    subscribe,
    () => state,
    () => CLOSED,
  );
  const { rect, pick } = menu;
  if (!rect || !pick) return null;
  const below = window.innerHeight - rect.bottom > 340;
  return (
    <div
      role="listbox"
      aria-label={t("menu")}
      className="fixed z-50 max-h-80 w-72 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-md border-2 border-foreground bg-popover p-1.5 font-sans text-popover-foreground shadow-[0_8px_24px_-12px_rgb(0_0_0/0.45)]"
      style={{
        left: Math.max(8, Math.min(rect.left, window.innerWidth - 296)),
        ...(below
          ? { top: rect.bottom + 6 }
          : { bottom: window.innerHeight - rect.top + 6 }),
      }}
    >
      {menu.choices.length === 0 && (
        <p className="px-2 py-1.5 text-sm text-muted-foreground">{t("none")}</p>
      )}
      {menu.choices.map((choice, i) => {
        const creating = "create" in choice;
        const parent = creating ? "" : titleIn(menu.pages, choice.parentId);
        return (
          <button
            key={creating ? "create" : choice.id}
            type="button"
            role="option"
            aria-selected={menu.index === i}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => pick(choice)}
            className={cn(
              "flex w-full items-center gap-3 rounded-sm px-2 py-1.5 text-left text-sm outline-none hover:bg-secondary [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground",
              menu.index === i && "bg-secondary",
            )}
          >
            {creating ? <Plus /> : <FileText />}
            <span className="min-w-0 flex-1 truncate">
              {creating ? t("create", { title: choice.create }) : choice.title}
            </span>
            {parent && (
              <span className="max-w-24 truncate text-xs text-muted-foreground">
                {parent}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
