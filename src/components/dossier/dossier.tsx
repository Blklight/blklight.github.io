"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import type {
  DossierBody,
  DossierCoverData,
  DossierSection,
  DossierSheetData,
} from "@/features/dossier/types";
import {
  type DossierState,
  useDossierState,
} from "@/features/dossier/use-dossier-state";
import { cn } from "@/lib/utils";
import { CoverInside } from "./cover-inside";
import { DossierCover } from "./dossier-cover";
import "./dossier.css";
import { DossierDock } from "./dossier-dock";
import { DossierFocus } from "./dossier-focus";
import { DossierSheet } from "./dossier-sheet";
import { DossierSidebar } from "./dossier-sidebar";
import { DossierStack } from "./dossier-stack";
import { DossierTabs, Ear, SheetEar } from "./dossier-tabs";
import {
  BOARD_EAR_SLOTS,
  EAR_W,
  LAYER,
  PANEL_PAD_X,
  PANEL_W,
  SHEET_BOTTOM,
  SHEET_TOP,
  SHEET_W,
  SINGLE_W,
  SPREAD_W,
} from "./geometry";
import { SheetBack } from "./sheet-back";
import { useFit } from "./use-fit";
import { useFolderMotion } from "./use-folder-motion";

export interface DossierCardContext {
  index: number;
  titleId: string;
  open: () => void;
}

export interface DossierProps<T> {
  cover: DossierCoverData;
  sections: DossierSection[];
  sheets: DossierSheetData<T>[];
  readIds: ReadonlySet<string>;
  initialState?: DossierState;
  renderCard: (
    sheet: DossierSheetData<T>,
    ctx: DossierCardContext,
  ) => ReactNode;
  renderDocument: (
    sheet: DossierSheetData<T>,
    /** Absent while it loads. */
    body?: DossierBody,
  ) => ReactNode;
  /** The folder's back, under the last sheet: where notes are kept. */
  renderNotes: () => ReactNode;
  /** Reading mode: right of the document (e.g. margin notes); `root` is the document element. */
  renderAside?: (
    sheet: DossierSheetData<T>,
    root: HTMLElement | null,
  ) => ReactNode;
  /** Reading mode: extra buttons next to the one that goes back to the folder. */
  renderActions?: (sheet: DossierSheetData<T>) => ReactNode;
  /**
   * Width of the binding between cover and back: the open cover and turned
   * sheets pivot on its middle. Only its inside (the board's crease) shows,
   * with the folder open; the printed spine is seen on a shelf, not here.
   */
  spineWidth?: number;
  /** Must return the same promise for the same sheet (cached loader). */
  getBody: (sheet: DossierSheetData<T>) => Promise<DossierBody>;
  onFocusChange?: (sheet: DossierSheetData<T> | undefined) => void;
}

const pad = (n: number) => String(n).padStart(2, "0");

const EASE = "ease-[cubic-bezier(.25,.8,.25,1)]";

export function Dossier<T>({
  cover,
  sections,
  sheets,
  readIds,
  initialState,
  renderCard,
  renderDocument,
  renderNotes,
  renderAside,
  renderActions,
  spineWidth: spineW = 0,
  getBody,
  onFocusChange,
}: DossierProps<T>) {
  const t = useTranslations("trail");
  const uid = useId();
  const notesIndex = sheets.length;
  const [state, dispatch] = useDossierState(sheets.length + 1, initialState);
  const [stageRef, fit] = useFit(spineW);
  const sheet = sheets[state.index];
  const isOpen = state.mode !== "closed";
  const focused = state.mode === "focus" && sheet ? sheet : undefined;
  const { coverOpen, pileIndex } = useFolderMotion(isOpen, state.index);
  const firstOf = (sectionId?: string) =>
    sheets.findIndex((s) => s.sectionId === sectionId);
  /** An ear goes with its section's first sheet. */
  const firstAhead = sections.findIndex((sec) => firstOf(sec.id) >= pileIndex);
  const passed =
    pileIndex === 0 ? 0 : firstAhead < 0 ? sections.length : firstAhead;
  const isDone = (id: string) =>
    sheets.filter((s) => s.sectionId === id).every((s) => readIds.has(s.id));
  const activeSection = isOpen ? sheets[pileIndex]?.sectionId : undefined;
  const readFlags = sheets.map((s) => readIds.has(s.id));

  const focus = (index: number) => {
    dispatch({ type: "focus", index });
  };
  const unfocus = () => {
    dispatch({ type: "unfocus" });
    window.scrollTo({ top: 0 });
    requestAnimationFrame(() =>
      document
        .getElementById(`${uid}-${sheet?.id}`)
        ?.querySelector("button")
        ?.focus(),
    );
  };
  const goTo = (index: number) => dispatch({ type: "goTo", index });
  const focusChange = useRef(onFocusChange);
  focusChange.current = onFocusChange;
  const focusedId = focused?.id;
  // biome-ignore lint/correctness/useExhaustiveDependencies: fire per document, also on mount when it starts focused (e.g. from the URL)
  useEffect(
    () => focusChange.current?.(sheets.find((s) => s.id === focusedId)),
    [focusedId],
  );
  const single = !!fit?.single;
  /** The open document has something beside it (a tutorial's exercises), in the index's place. */
  const [besideOpen, setBesideOpen] = useState(false);

  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyRef.current = (e) => {
    if (state.mode === "focus") {
      // Escape first puts away what is beside the document, or an index lying over it.
      if (e.key === "Escape" && !besideOpen && !(dockOpen && !beside))
        unfocus();
      return;
    }
    if (
      e.target instanceof Element &&
      e.target.closest("input, textarea, select, [contenteditable]")
    )
      return;
    if (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key)) {
      e.preventDefault();
      dispatch({ type: "next" });
    } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) {
      e.preventDefault();
      dispatch({ type: "prev" });
    }
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /** The index fits beside what is open; where it does not, it opens over it. */
  const beside = !!(focused ? fit?.reading : fit?.roomy);
  /** The reader's choice; until there is one, it stays open where it fits. */
  const [dockChoice, setDockChoice] = useState<boolean>();
  const dockOpen = dockChoice ?? beside;
  const inCover = pileIndex === 0 && !single;
  const docked = !!focused || (isOpen && !inCover);

  const index = (tab?: { expanded: boolean; onToggle: () => void }) => (
    <DossierSidebar
      code={cover.code}
      sections={sections}
      sheets={sheets}
      currentIndex={state.index}
      readIds={readIds}
      expandCurrent={!!focused}
      onSelect={(i) => {
        if (!beside) setDockChoice(undefined);
        (focused ? focus : goTo)(i);
      }}
      tab={tab}
    />
  );
  const pageLabel =
    state.index === notesIndex
      ? t("notes")
      : t("docOf", { number: pad(state.index + 1), total: pad(sheets.length) });

  return (
    <>
      <section
        aria-roledescription={t("folder")}
        aria-label={cover.title}
        inert={focused ? true : undefined}
        className={cn(
          "flex h-[calc(100dvh-3.5rem)] flex-col px-4 pt-5 pb-4 max-md:pb-16 transition-[filter,transform,opacity] duration-500",
          focused &&
            "pointer-events-none fixed inset-x-0 top-14 bottom-0 z-0 scale-[0.94] opacity-60 blur-[3px] brightness-75",
        )}
      >
        {single && isOpen && !focused && (
          <div className="mb-3 flex justify-end font-mono text-[0.68rem] uppercase tracking-widest">
            {state.index === notesIndex ? (
              <button
                type="button"
                onClick={() => goTo(0)}
                className="border border-foreground px-2.5 py-1 focus-visible:outline-2 focus-visible:outline-ring"
              >
                ← {t("documents")}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => dispatch({ type: "close" })}
                className="border border-foreground px-2.5 py-1 focus-visible:outline-2 focus-visible:outline-ring"
              >
                {t("closeFolder")}
              </button>
            )}
          </div>
        )}
        <div ref={stageRef} className="relative min-h-0 flex-1">
          {fit && (
            <div
              className={cn(
                "absolute top-0 left-1/2 origin-top",
                single && "overflow-hidden",
              )}
              style={{
                width: single ? SINGLE_W : SPREAD_W + spineW,
                height: fit.height,
                transform: `translateX(-50%) scale(${fit.scale})`,
              }}
            >
              <div
                className={cn(
                  "absolute inset-y-0 transition-transform duration-[900ms] [perspective:2800px] motion-reduce:transition-none",
                  EASE,
                )}
                style={{
                  left: single ? -(PANEL_W + spineW) : EAR_W,
                  width: PANEL_W * 2 + spineW,
                  transform:
                    coverOpen || single
                      ? "none"
                      : `translateX(${-(PANEL_W + spineW) / 2}px)`,
                }}
              >
                {spineW > 0 && (
                  <div
                    aria-hidden
                    className={cn(
                      "dossier-board-inside absolute inset-y-0 shadow-[inset_6px_0_8px_-4px_rgb(0_0_0/0.45),inset_-6px_0_8px_-4px_rgb(0_0_0/0.45)] transition-opacity motion-reduce:transition-none",
                      // Quick both ways: a long fade showed the crease while the folder moved.
                      coverOpen
                        ? "opacity-100 duration-[250ms]"
                        : "opacity-0 duration-150",
                    )}
                    style={{ left: PANEL_W, width: spineW }}
                  />
                )}
                <div
                  className="absolute inset-y-0 right-0"
                  style={{ width: PANEL_W }}
                >
                  <div
                    aria-hidden
                    className="dossier-board-inside absolute inset-0 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.6)]"
                  />
                  <Ear
                    slot={0}
                    total={BOARD_EAR_SLOTS}
                    active={isOpen && state.index === notesIndex}
                    label={cover.code}
                    onClick={() => goTo(notesIndex)}
                    className="dossier-ear-inside"
                    style={{ zIndex: LAYER.board }}
                  />
                  <DossierStack
                    sheets={sheets}
                    index={pileIndex}
                    width={SHEET_W}
                    spine={spineW}
                    style={{
                      top: SHEET_TOP,
                      bottom: SHEET_BOTTOM,
                      left: PANEL_PAD_X,
                      width: SHEET_W,
                    }}
                    onNext={() => dispatch({ type: "next" })}
                    onPrev={() => dispatch({ type: "prev" })}
                    bottom={renderNotes()}
                    ears={(isDrawn) => (
                      <DossierTabs
                        sections={sections}
                        activeSectionId={activeSection}
                        passed={passed}
                        doneIds={sections.map((x) => x.id).filter(isDone)}
                        closed={!isOpen}
                        isCarried={(id) => isDrawn(firstOf(id))}
                        onSection={(id) => {
                          const i = firstOf(id);
                          if (i >= 0) goTo(i);
                        }}
                        spine={spineW}
                      />
                    )}
                    renderEar={(s, i, side) => {
                      const at = sections.findIndex(
                        (x) => x.id === s.sectionId,
                      );
                      if (at < 0 || firstOf(s.sectionId) !== i) return null;
                      return (
                        <SheetEar
                          section={sections[at]}
                          index={at}
                          side={side}
                          done={isDone(sections[at].id)}
                          dim={s.sectionId !== activeSection}
                        />
                      );
                    }}
                    renderBack={(s, i) => (
                      <SheetBack
                        index={i}
                        title={s.title}
                        read={readIds.has(s.id)}
                        onBack={() => goTo(i)}
                      />
                    )}
                    renderSheet={(s, i) => (
                      <DossierSheet
                        labelledBy={`${uid}-${s.id}`}
                        accent={
                          sections.find((x) => x.id === s.sectionId)?.color
                        }
                      >
                        {renderCard(s, {
                          index: i,
                          titleId: `${uid}-${s.id}`,
                          open: () => focus(i),
                        })}
                      </DossierSheet>
                    )}
                  />
                  <div
                    className={cn(
                      "absolute bottom-0 flex h-16 items-center justify-between font-mono text-[0.68rem] uppercase tracking-widest text-[oklch(0.92_0.012_85)]",
                      // One page at a time is a phone: the folder is drawn at about half its size.
                      single && "text-base tracking-wide",
                    )}
                    style={{
                      left: PANEL_PAD_X,
                      width: SHEET_W,
                      zIndex: LAYER.nav,
                    }}
                  >
                    <button
                      type="button"
                      disabled={!isOpen}
                      onClick={() => dispatch({ type: "prev" })}
                      className="self-stretch px-4 hover:underline disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-current"
                    >
                      ← {t("previous")}
                    </button>
                    <span aria-live="polite" className="opacity-60">
                      {pageLabel}
                    </span>
                    <button
                      type="button"
                      disabled={state.index === notesIndex}
                      onClick={() => dispatch({ type: "next" })}
                      className="self-stretch px-4 hover:underline disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-current"
                    >
                      {t("next")} →
                    </button>
                  </div>

                  <div
                    className={cn(
                      "absolute inset-0 origin-left transition-transform duration-[900ms] [transform-style:preserve-3d] motion-reduce:transition-none",
                      EASE,
                    )}
                    style={{
                      zIndex: LAYER.cover,
                      transform: coverOpen ? "rotateY(-180deg)" : "none",
                      transformOrigin: `${-spineW / 2}px 50%`,
                    }}
                  >
                    <div
                      className="absolute inset-0 [backface-visibility:hidden]"
                      aria-hidden={isOpen ? true : undefined}
                      inert={isOpen ? true : undefined}
                    >
                      <DossierCover
                        cover={cover}
                        readFlags={readFlags}
                        openLabel={
                          state.index > 0 && state.index < notesIndex
                            ? t("continueAt", { number: pad(state.index + 1) })
                            : undefined
                        }
                        onOpen={() => dispatch({ type: "open" })}
                      />
                      <Ear
                        slot={0}
                        total={BOARD_EAR_SLOTS}
                        active
                        label={<span className="sr-only">{cover.code}</span>}
                        onClick={() => dispatch({ type: "open" })}
                        className="dossier-ear-outside"
                      />
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-[900ms]"
                        style={{ opacity: coverOpen ? 0.6 : 0 }}
                      />
                    </div>
                    <div
                      className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]"
                      aria-hidden={isOpen ? undefined : true}
                      inert={isOpen ? undefined : true}
                    >
                      <CoverInside readFlags={readFlags} indexHere={inCover}>
                        {index()}
                      </CoverInside>
                      <Ear
                        slot={0}
                        total={BOARD_EAR_SLOTS}
                        side="left"
                        label={cover.code}
                        onClick={() =>
                          state.index === notesIndex
                            ? goTo(0)
                            : dispatch({ type: "close" })
                        }
                        className="dossier-ear-inside"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {focused && (
        <DossierFocus
          key={focused.id}
          sheet={focused}
          bodyPromise={getBody(focused)}
          renderDocument={(body) => renderDocument(focused, body)}
          onClose={unfocus}
          besideOpen={besideOpen}
          onBesideChange={setBesideOpen}
          actions={renderActions?.(focused)}
          aside={renderAside ? (root) => renderAside(focused, root) : undefined}
        />
      )}
      <DossierDock
        state={!docked || besideOpen ? "away" : dockOpen ? "open" : "tab"}
        onDismiss={beside ? undefined : () => setDockChoice(undefined)}
      >
        {index({
          expanded: dockOpen,
          onToggle: () =>
            setDockChoice(dockOpen === beside ? !beside : undefined),
        })}
      </DossierDock>
    </>
  );
}
