"use client";

import { NodeSelection, Selection } from "@tiptap/pm/state";
import { type Editor, EditorContent, useEditorState } from "@tiptap/react";
import { ImagePlus, Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef } from "react";
import { type Control, useController } from "react-hook-form";
import { BlockHandle } from "@/components/escrever/block-handle";
import {
  EditorBlockMenu,
  EditorBubbleMenu,
} from "@/components/escrever/editor-toolbar";
import { ImageInsertDialog } from "@/components/escrever/image-insert";
import { SlashMenu } from "@/components/escrever/slash-command";
import type { DocumentFormValues } from "@/components/escrever/use-document-form";
import { typeTheme } from "@/components/feed/cards/card-theme";
import { appendSection } from "@/features/project/append-section";
import { cn } from "@/lib/utils";
import { Action } from "./block-frame";
import { PROJECT_INSERT_GROUPS } from "./project-extensions";
import { ProjectSheetFields } from "./project-sheet-fields";
import { useImagePicker } from "./use-image-picker";

const LABEL = "font-mono text-xs uppercase tracking-widest";

/** Text at the reader's measure, bands and blocks across the page (see ProjectBlocks); bands numbered in order. */
const CANVAS = cn(
  "[&_.ProseMirror]:pb-8 [&_.ProseMirror]:[counter-reset:plate]",
  "[&_.ProseMirror>*]:max-w-[47rem] [&_.ProseMirror>*]:px-4 md:[&_.ProseMirror>*]:max-w-[49rem] md:[&_.ProseMirror>*]:px-8",
  "[&_.ProseMirror>:is(.node-plate,.node-plateGallery,.node-plateStats,.node-plateQuote,[data-plate-columns])]:max-w-none",
  "[&_.ProseMirror>.node-plate]:px-0 md:[&_.ProseMirror>.node-plate]:px-0",
);

function AddSection({
  onClick,
  className,
}: {
  onClick: () => void;
  className?: string;
}) {
  const te = useTranslations("project.editor");
  const tb = useTranslations("blocks.items");
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={te("sectionAdd")}
      className={cn(
        LABEL,
        "flex flex-1 cursor-pointer items-center justify-center gap-2 px-4 py-3 outline-none hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background",
        className,
      )}
    >
      <Plus aria-hidden className="size-4" />
      {tb("plate")}
    </button>
  );
}

/** The bands' titles, in order, for the index. */
function useSections(editor: Editor) {
  return (
    useEditorState({
      editor,
      selector: ({ editor: e }) => {
        const titles: string[] = [];
        e?.state.doc.forEach((node) => {
          if (node.type.name === "plate") titles.push(node.attrs.title ?? "");
        });
        return titles;
      },
    }) ?? []
  );
}

/**
 * A project written where it will be read: the showcase itself, editable in place. The title and abstract on the
 * cover, the fact sheet beside them, the cover whole, the index of sections, then the document, whose bands and
 * blocks are drawn as the reader draws them and whose text keeps the reader's measure.
 */
export function ProjectCanvas({
  editor,
  control,
  fontClass,
  typography,
  byline,
  coverUrl,
  onCoverChange,
  bar,
  onShowLinkModal,
}: {
  editor: Editor;
  control: Control<DocumentFormValues>;
  fontClass: string;
  typography: string;
  byline: ReactNode;
  coverUrl: string | null;
  onCoverChange: (url: string | null) => void;
  /** The fixed bar's contents: type, state, font, save and publish. */
  bar: ReactNode;
  onShowLinkModal: () => void;
}) {
  const t = useTranslations("project");
  const te = useTranslations("project.editor");
  const tk = useTranslations("kinds.project");
  const { field: title } = useController({ control, name: "title" });
  const { field: abstract } = useController({ control, name: "subtitle" });
  const abstractRef = useRef<HTMLTextAreaElement | null>(null);
  const sections = useSections(editor);

  // A project opens on a band, which the editor takes as selected: its controls would cover the text unasked.
  useEffect(() => {
    const { doc, selection, tr } = editor.state;
    if (editor.isFocused || !(selection instanceof NodeSelection)) return;
    const text = Selection.findFrom(doc.resolve(0), 1, true);
    if (text) editor.view.dispatch(tr.setSelection(text));
  }, [editor]);

  // A new band at the end; its title takes the cursor.
  const addSection = () => {
    appendSection(editor);
    requestAnimationFrame(() => {
      const band = [...editor.view.dom.querySelectorAll("[data-plate]")].at(-1);
      band?.scrollIntoView({ block: "center" });
      band?.querySelector("textarea")?.focus({ preventScroll: true });
    });
  };
  const goTo = (i: number) =>
    editor.view.dom
      .querySelectorAll("[data-plate]")
      [i]?.scrollIntoView({ behavior: "smooth", block: "start" });
  const { picker, pick } = useImagePicker(onCoverChange);

  return (
    <div className={cn("bg-background", fontClass)}>
      <div className="z-40 flex md:sticky md:top-12 lg:top-[3.6rem] flex-wrap items-center gap-x-4 gap-y-2 border-foreground border-b bg-background/95 px-4 py-2 backdrop-blur-sm md:px-8">
        {bar}
      </div>

      <header className="grid border-foreground border-b lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)]">
        <div className="background-texture relative flex flex-col justify-between gap-12 px-4 py-10 md:px-8 md:py-14">
          <span
            aria-hidden
            className={cn(
              typeTheme("project").solid,
              "background-texture absolute inset-y-0 left-0 w-1.5 md:w-2",
            )}
          />
          <span
            className={cn(
              LABEL,
              typeTheme("project").solid,
              "background-texture self-start px-2 py-1",
            )}
          >
            {t("label")}
          </span>
          <div>
            <textarea
              {...title}
              rows={1}
              // One line of title: Enter goes on to the abstract.
              onKeyDown={(e) => {
                if (e.key !== "Enter") return;
                e.preventDefault();
                abstractRef.current?.focus();
              }}
              maxLength={200}
              placeholder={tk("titlePlaceholder")}
              aria-label={tk("titlePlaceholder")}
              data-doc-title
              className={cn(
                fontClass,
                "field-sizing-content -mb-[0.15em] block w-full max-w-[16ch] pb-[0.15em] resize-none overflow-hidden text-balance bg-transparent font-bold text-5xl leading-[0.92] tracking-tight outline-none placeholder:text-foreground/30 md:text-7xl xl:text-8xl",
              )}
            />
            <textarea
              {...abstract}
              ref={(el) => {
                abstract.ref(el);
                abstractRef.current = el;
              }}
              value={abstract.value ?? ""}
              rows={1}
              maxLength={300}
              placeholder={tk("abstractPlaceholder")}
              aria-label={tk("abstractPlaceholder")}
              className={cn(
                fontClass,
                "field-sizing-content mt-8 block w-full overflow-hidden max-w-[52ch] resize-none border-foreground border-l-2 bg-transparent pl-4 text-pretty text-xl leading-relaxed outline-none placeholder:text-foreground/40",
              )}
            />
          </div>
          <div
            className={cn(
              LABEL,
              "flex flex-wrap items-baseline justify-between gap-4 border-foreground border-t pt-4",
            )}
          >
            <span>{byline}</span>
            <span>
              <span className="font-pixel text-base tabular-nums">
                {String(sections.length).padStart(2, "0")}
              </span>{" "}
              {t("plates")}
            </span>
          </div>
        </div>
        <div className="reader-desk border-foreground font-mono border-t p-4 md:p-6 lg:border-t-0 lg:border-l">
          <ProjectSheetFields control={control} title={title.value} />
        </div>
      </header>

      <div className="reader-desk group/cover relative flex min-h-48 items-center justify-center border-foreground border-b">
        {coverUrl ? (
          <>
            {/* biome-ignore lint/performance/noImgElement: the author's own address, from any host */}
            <img
              src={coverUrl}
              alt=""
              className="block max-h-[80svh] w-auto max-w-full object-contain"
            />
            <div className="absolute top-3 right-3 flex gap-2">
              <Action label={te("coverChange")} onClick={pick}>
                <ImagePlus aria-hidden className="size-3.5" />
                {te("coverChange")}
              </Action>
              <Action
                label={te("coverRemove")}
                onClick={() => onCoverChange(null)}
              >
                <Trash2 aria-hidden className="size-3.5" />
                {te("coverRemove")}
              </Action>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={pick}
            className="m-6 flex flex-col items-center gap-2 border border-foreground/40 border-dashed px-10 py-10 font-mono text-xs uppercase tracking-widest hover:bg-foreground/5"
          >
            <ImagePlus aria-hidden className="size-5" />
            {te("coverAdd")}
            <span className="max-w-[40ch] text-center normal-case tracking-normal text-muted-foreground">
              {te("coverHint")}
            </span>
          </button>
        )}
        {picker}
      </div>

      <nav
        aria-label={t("plates")}
        className="background-texture flex border-foreground border-b"
      >
        <span
          className={cn(
            LABEL,
            "hidden shrink-0 items-center border-foreground border-r bg-foreground px-4 text-background md:flex md:px-8",
          )}
        >
          {t("plates")}
        </span>
        <ol className="m-0 flex min-w-0 flex-1 list-none overflow-x-auto p-0 [scrollbar-width:none]">
          {sections.map((section, i) => (
            <li
              // biome-ignore lint/suspicious/noArrayIndexKey: the index follows the bands' order
              key={i}
              className="m-0 flex min-w-36 flex-1 border-foreground border-r"
            >
              <button
                type="button"
                onClick={() => goTo(i)}
                className="flex flex-1 cursor-pointer flex-col justify-between gap-3 px-4 py-3 text-left outline-none hover:bg-magenta-400 hover:text-dark focus-visible:bg-magenta-400 focus-visible:text-dark"
              >
                <span className="font-pixel text-2xl tabular-nums leading-none">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-xs uppercase leading-snug tracking-wider">
                  {section || te("titlePlaceholder")}
                </span>
              </button>
            </li>
          ))}
          <li className="m-0 flex min-w-36 flex-1">
            <AddSection onClick={addSection} />
          </li>
        </ol>
      </nav>

      <div
        data-testid="editor-content"
        lang="pt-BR"
        className={cn(
          CANVAS,
          "background-texture relative editor-wrapper doc-prose pt-10",
          `editor-${typography}`,
        )}
      >
        <EditorContent editor={editor} />
        <div className="flex justify-center px-4 pb-24">
          <AddSection
            onClick={addSection}
            className="flex-none border border-foreground border-dashed px-8 py-4"
          />
        </div>
        <EditorBubbleMenu editor={editor} onShowLinkModal={onShowLinkModal} />
        <EditorBlockMenu editor={editor} groups={PROJECT_INSERT_GROUPS} />
        <BlockHandle editor={editor} />
        <SlashMenu />
        <ImageInsertDialog />
      </div>
    </div>
  );
}
