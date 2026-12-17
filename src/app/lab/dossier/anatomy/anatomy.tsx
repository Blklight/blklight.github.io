"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Spine, spineWidth } from "@/components/binding/spine";
import { ArticleCard } from "@/components/dossier/article-card";
import { BlklightPaper } from "@/components/dossier/blklight-paper";
import { OpenDocument } from "@/components/dossier/open-document";
import { DossierCover, DossierProgress } from "@/components/dossier/dossier-cover";
import { BodySkeleton } from "@/components/dossier/dossier-focus";
import { DossierSheet } from "@/components/dossier/dossier-sheet";
import { type DockState, DossierDock } from "@/components/dossier/dossier-dock";
import { DossierSidebar } from "@/components/dossier/dossier-sidebar";
import { DossierStamp } from "@/components/dossier/dossier-stamp";
import { DossierTabs, Ear, SheetEar } from "@/components/dossier/dossier-tabs";
import "@/components/dossier/dossier.css";
import {
  BOARD_EAR_SLOTS,
  EARS_BOTTOM,
  EARS_TOP,
  LAYER,
  PANEL_GAP_R,
  PANEL_PAD_X,
  PANEL_W,
  SHEET_BOTTOM,
  SHEET_TOP,
  SHEET_W,
  TAB_NUM_W,
  TAB_TEXT_W,
} from "@/components/dossier/geometry";
import { Navbar } from "@/components/navbar";
import { BoardCard } from "@/components/notes/board-card";
import { MarkerToggle } from "@/components/notes/marker-toggle";
import { NotePaper } from "@/components/notes/note-paper";
import { NotesBoard } from "@/components/notes/notes-board";
import { type NoteGroup, NotesPocket, Pile } from "@/components/notes/notes-pocket";
import { ARTICLE_BODIES, ARTICLES_BY_ID, TRAIL_REACT } from "@/features/dossier/mock";
import { trailToDossier } from "@/features/dossier/trail-adapter";
import type { Stamp } from "@/features/dossier/types";
import { useNotesStore } from "@/features/notes/store";
import type { Annotation } from "@/features/notes/types";
import type { DocumentFull } from "@/types/api.types";
import { SheetBack } from "@/components/dossier/sheet-back";
import { cn } from "@/lib/utils";
import { Group, Specimen, Tree, type TreeNode, Variant } from "./specimen";

const AUTHOR = { displayName: "Equipe Blklight", username: "blklight" };
const dossier = trailToDossier(TRAIL_REACT, ARTICLES_BY_ID);
const [blue, amber, green] = TRAIL_REACT.sections.map((s) => s.color);
const first = dossier.sheets[0];
const noop = () => {};
/** Board height of the real folder on a 1440×900 screen (the board is PANEL_W × BOARD_H). */
const BOARD_H = 808;
const SHEET_H = BOARD_H - SHEET_TOP - SHEET_BOTTOM;

/** Pocket flap height, as % of the notes area (same as /lab/dossier). */
const POCKET_H = 30;

/** The folder's back at real size with the pocket: piles, then the flap drawn over them. */
function PocketPlate({ groups, flap }: { groups: NoteGroup[]; flap?: boolean }) {
  return (
    <div className="dossier-board-inside relative" style={{ width: PANEL_W, height: BOARD_H }}>
      <div
        className="absolute"
        style={{ top: SHEET_TOP, bottom: SHEET_BOTTOM, left: PANEL_PAD_X, width: SHEET_W }}
      >
        <NotesPocket
          pileTop={`calc(${100 - POCKET_H}% + ${SHEET_BOTTOM - 48}px)`}
          groups={groups}
          onOpenBoard={noop}
        />
        {flap && (
          <div
            aria-hidden
            className="dossier-board pointer-events-none absolute shadow-[0_-8px_18px_rgb(0_0_0/0.4)] [clip-path:polygon(0_8%,50%_0,100%_8%,100%_100%,0_100%)]"
            style={{ left: -PANEL_PAD_X, right: -PANEL_GAP_R, bottom: -SHEET_BOTTOM, height: `${POCKET_H}%` }}
          />
        )}
      </div>
    </div>
  );
}

/** A dashed box over one part of the tab, with its name and size. */
function Region({
  left,
  width,
  label,
  labelClassName,
}: {
  left: number;
  width: number;
  label: string;
  labelClassName: string;
}) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute z-[1010] border border-dashed border-foreground"
      style={{ left, width, top: SHEET_TOP + (SHEET_H * EARS_TOP) / 100, bottom: SHEET_BOTTOM + (SHEET_H * EARS_BOTTOM) / 100 }}
    >
      <span
        className={cn(
          "absolute whitespace-nowrap bg-background px-1 font-mono text-[0.6rem] uppercase tracking-widest text-foreground",
          labelClassName,
        )}
      >
        {label}
      </span>
    </div>
  );
}

/** The folder's back at real size: the board, the sheet over it, the dividers at its right edge. */
function TabsPlate({
  withSheet,
  explode,
  longTitle,
}: {
  withSheet?: boolean;
  explode?: boolean;
  longTitle?: boolean;
}) {
  const sections = longTitle
    ? dossier.sections.map((s) => ({ ...s, title: "Desempenho, medição e otimização" }))
    : dossier.sections;
  return (
    <div className="relative isolate" style={{ width: PANEL_W + TAB_NUM_W + 8, height: BOARD_H }}>
      <div className="dossier-board-inside absolute inset-y-0 left-0" style={{ width: PANEL_W }} />
      <div
        className={cn(
          "absolute",
          withSheet ? "bg-card shadow-md" : "border border-dashed border-light/60",
        )}
        style={{ top: SHEET_TOP, bottom: SHEET_BOTTOM, left: PANEL_PAD_X, width: SHEET_W, zIndex: LAYER.pile }}
      >
        {!withSheet && (
          <span className="absolute top-2 left-2 font-mono text-[0.6rem] uppercase tracking-widest text-light/70">
            lugar da folha
          </span>
        )}
        <SheetEar section={sections[1]} index={1} />
        <DossierTabs
          sections={sections}
          activeSectionId={sections[1].id}
          doneIds={[dossier.sections[0].id]}
          isCarried={(id) => id === sections[1].id}
          onSection={noop}
        />
      </div>
      {explode && (
        <>
          <Region left={PANEL_W - TAB_TEXT_W} width={TAB_TEXT_W - PANEL_GAP_R} label={`título · ${TAB_TEXT_W - PANEL_GAP_R}px · sobre a folha`} labelClassName="-top-12 right-0" />
          <Region left={PANEL_W} width={TAB_NUM_W} label={`número · ${TAB_NUM_W}px · fora do papelão`} labelClassName="-top-6 left-0" />
        </>
      )}
    </div>
  );
}

const NOW = "2026-12-01T12:00:00.000Z";
let seq = 0;
const note = (patch: Partial<Annotation>): Annotation => ({
  id: `anat-${++seq}`,
  scopeId: "anatomia",
  text: "",
  createdAt: NOW,
  updatedAt: NOW,
  ...patch,
});
const quote = (exact: string) => ({ exact, prefix: "", suffix: "" });

const NOTES = {
  quoted: note({
    color: blue,
    anchor: quote("Leia com calma e rode cada exemplo"),
    text: "Rodar os exemplos com o DevTools aberto na aba Components.",
  }),
  loose: note({ color: amber, text: "Revisar useEffect antes do exercício 2." }),
  lost: note({ color: green, anchor: quote("um trecho que saiu do texto") }),
  neutral: note({ text: "Nota sem aba: cor neutra." }),
};

/** A document with its author's own paper, font and letterhead. */
const DESIGNED: DocumentFull = {
  id: "anat-designed",
  title: first.title,
  abstract: "Papel, fonte e timbre escolhidos por quem escreveu.",
  content: {
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Por que um gerenciador de versões" }] },
      { type: "paragraph", content: [{ type: "text", text: "Cada projeto pede uma versão. Trocar à mão funciona até o dia em que não funciona." }] },
      { type: "codeBlock", attrs: { language: "bash" }, content: [{ type: "text", text: "bun --version" }] },
    ],
  },
  coverImageUrl: null,
  slug: first.slug,
  typeName: "tutorial",
  publishedAt: NOW,
  updatedAt: NOW,
  author: { username: AUTHOR.username, displayName: AUTHOR.displayName, avatarUrl: null },
  style: {
    typography: "geometric",
    paperStyle: { bg: "#1F3A34", text: "#FFFFFF" },
    paperTexture: { type: "grid", size: 24, opacity: 0.08 },
    coverSettings: null,
    documentHeader: { enabled: true, mode: "custom", lines: ["Caderno de campo", "{{publicador}}"] },
    documentFooter: { enabled: true, mode: "custom", lines: ["Caderno de campo"] },
    documentSignature: null,
  },
  authorship: null,
  likes: { likesCount: 0, likedByMe: null },
  category: null,
  tags: [],
  organization: null,
};

const STAMPS: Stamp[] = [
  { label: "Lido", tone: "read" },
  { label: "Revisado", tone: "ok" },
  { label: "Revisar", tone: "warn" },
  { label: "Obsoleto", tone: "danger" },
  { label: "Rascunho", tone: "neutral" },
  { label: "Leitura obrigatória", tone: "danger" },
];

const pileGroup = (label: string, color: string | undefined, n: number): NoteGroup => ({
  id: label,
  label,
  color,
  notes: Array.from({ length: n }, () => note({ color })),
});

const POCKET_GROUPS = [
  pileGroup("Fundamentos", blue, 3),
  pileGroup("Estado", amber, 1),
  pileGroup("Soltas", undefined, 2),
];

const TREE: TreeNode[] = [
  {
    name: "Dossier",
    href: "/lab/dossier",
    children: [
      {
        name: "Pasta",
        href: "#pasta",
        children: [
          { name: "DossierCover", href: "#cover" },
          { name: "DossierProgress", href: "#progress" },
          { name: "DossierStamp", href: "#stamp" },
          { name: "Spine", href: "#spine" },
        ],
      },
      {
        name: "Navegação",
        href: "#navegacao",
        children: [
          { name: "Ear", href: "#ear" },
          { name: "DossierTabs + SheetEar", href: "#tabs" },
          { name: "DossierSidebar", href: "#sidebar" },
          { name: "DossierDock", href: "#dock" },
        ],
      },
      {
        name: "Folhas",
        href: "#folhas",
        children: [
          { name: "DossierStack (só na composição)" },
          {
            name: "DossierSheet",
            href: "#sheet",
            children: [{ name: "ArticleCard", href: "#sheet" }],
          },
          { name: "SheetBack", href: "#sheet-back" },
          { name: "BlklightPaper", href: "#paper" },
        ],
      },
      {
        name: "Leitura",
        href: "#leitura",
        children: [
          { name: "DossierFocus (só na composição)" },
          { name: "OpenDocument", href: "#open-document" },
          { name: "BodySkeleton", href: "#skeleton" },
        ],
      },
      {
        name: "Anotações",
        href: "#anotacoes",
        children: [
          { name: "MarkerToggle", href: "#marker" },
          { name: "ReadingNotes (só na composição)" },
          { name: "NotePaper", href: "#note-paper" },
          {
            name: "NotesPocket",
            href: "#pocket",
            children: [{ name: "Pile", href: "#pile" }],
          },
          {
            name: "NotesBoard",
            href: "#board",
            children: [{ name: "BoardCard", href: "#board-card" }],
          },
        ],
      },
    ],
  },
];

function ThemeSwitch() {
  const { theme, setTheme } = useTheme();
  // The theme is only known on the client.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const current = mounted ? theme : undefined;
  return (
    <div role="group" aria-label="Tema" className="flex gap-1">
      {(["light", "dark", "book"] as const).map((t) => (
        <button
          key={t}
          type="button"
          aria-pressed={current === t}
          onClick={() => setTheme(t)}
          className={cn(
            "border border-foreground px-2 py-1 font-mono text-xs uppercase tracking-widest",
            current === t && "bg-foreground text-background",
          )}
        >
          {t}
        </button>
      ))}
    </div>
  );
}

/** The real board, over the lab's own notes (TRL-004), as /lab/dossier opens it. */
function BoardLauncher() {
  const [open, setOpen] = useState(false);
  const all = useNotesStore((s) => s.notes);
  const notes = all.filter((n) => n.scopeId === TRAIL_REACT.id);
  const tabOf = (n: Annotation) =>
    n.sectionId ?? dossier.sheets.find((s) => s.id === n.docId)?.sectionId ?? "";
  const groups: NoteGroup[] = [
    ...dossier.sections.map((s) => ({
      id: s.id,
      label: s.title,
      color: s.color,
      notes: notes.filter((n) => tabOf(n) === s.id),
    })),
    { id: "_loose", label: "Soltas", notes: notes.filter((n) => !tabOf(n)) },
  ];
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="border border-foreground px-3 py-1.5 font-mono text-xs uppercase tracking-widest"
      >
        Abrir o quadro ({notes.length} notas do lab)
      </button>
      {open && (
        <NotesBoard
          title={`Quadro · ${TRAIL_REACT.code}`}
          scopeId={TRAIL_REACT.id}
          groups={groups}
          tabs={dossier.sections}
          tabOf={tabOf}
          labelOf={(n) => ARTICLES_BY_ID.get(n.docId ?? "")?.title ?? "Solta"}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  );
}

export function DossierAnatomy() {
  const [dock, setDock] = useState<DockState>("tab");
  const flags = dossier.sheets.map((_, i) => i < 5);
  const second = dossier.sheets[1];
  const readIds = new Set(dossier.sheets.slice(0, 5).map((s) => s.id));
  const sidebar = (expand: boolean, tab?: { expanded: boolean; onToggle: () => void }) => (
    <DossierSidebar
      code={dossier.cover.code}
      sections={dossier.sections}
      sheets={dossier.sheets}
      currentIndex={5}
      readIds={readIds}
      expandCurrent={expand}
      onSelect={noop}
      tab={tab}
    />
  );

  return (
    <>
      <Navbar />
      <main className="px-4 pb-24 md:px-8">
        <header className="flex flex-wrap items-end justify-between gap-6 border-foreground border-b py-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
              <Link href="/lab/dossier" className="hover:underline">
                Lab · Dossiê
              </Link>{" "}
              · anatomia
            </p>
            <h1 className="font-mono text-4xl font-bold uppercase tracking-tight md:text-5xl">
              Anatomia do dossiê
            </h1>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              Cada peça sozinha, com o arquivo e as props, agrupada pela camada em
              que entra na pasta. Dados de exemplo da trilha {TRAIL_REACT.code}.
            </p>
          </div>
          <ThemeSwitch />
        </header>

        <nav aria-label="Estrutura" className="py-8">
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Estrutura
          </p>
          <Tree nodes={TREE} />
        </nav>

        <Group
          id="pasta"
          index="01"
          title="Pasta"
          lead="O que se vê com a pasta fechada: a capa de papelão, a etiqueta e o progresso. O selo aparece nas folhas."
        >
          <Specimen
            id="cover"
            name="DossierCover"
            file="src/components/dossier/dossier-cover.tsx"
            props={["cover", "readFlags", "openLabel?", "onOpen"]}
          >
            <Variant label="Primeira visita" style={{ width: PANEL_W, height: BOARD_H }}>
              <DossierCover cover={dossier.cover} readFlags={flags.map(() => false)} onOpen={noop} />
            </Variant>
            <Variant label="Continuar" style={{ width: PANEL_W, height: BOARD_H }}>
              <DossierCover
                cover={dossier.cover}
                readFlags={flags}
                openLabel="Continuar · Doc. 06 →"
                onOpen={noop}
              />
            </Variant>
          </Specimen>
          <Specimen
            id="spine"
            name="Spine"
            file="src/components/binding/spine.tsx"
            props={["data", "className?", "style?"]}
            note="A lombada impressa só se vê de lado, na estante. Na pasta, o espaço dela fica entre a capa e o fundo (a capa e as folhas viradas giram no meio) e mostra só o vinco do papelão, com a pasta aberta. Espessura por spineWidth(kind, documentos): trilha fina, livro mais grossa, sempre entre um mínimo e um máximo."
          >
            {[4, 12, 30].map((count) => (
              <Variant
                key={count}
                label={`Trilha · ${count} documentos · ${spineWidth("trail", count)}px`}
                style={{ width: spineWidth("trail", count), height: BOARD_H }}
              >
                <Spine
                  data={{
                    kind: "trail",
                    label: "Trilha",
                    title: dossier.cover.title,
                    meta: `${AUTHOR.displayName} · ${dossier.cover.code}`,
                    colors: TRAIL_REACT.sections.flatMap((s) => (s.color ? [s.color] : [])),
                  }}
                />
              </Variant>
            ))}
            <Variant
              label={`Livro · 20 capítulos · ${spineWidth("book", 20)}px`}
              style={{ width: spineWidth("book", 20), height: BOARD_H }}
            >
              <Spine data={{ kind: "book", label: "Livro", title: "Um título longo de livro", meta: AUTHOR.displayName }} />
            </Variant>
          </Specimen>
          <Specimen
            id="progress"
            name="DossierProgress"
            file="src/components/dossier/dossier-cover.tsx"
            props={["readFlags", "className?", "style?"]}
            note="Na pasta aberta fica sobre o verso da capa, no papelão."
          >
            {[0, 5, dossier.sheets.length].map((n) => (
              <Variant key={n} label={`${n} lidos`} className="dossier-board w-80 p-5">
                <DossierProgress readFlags={dossier.sheets.map((_, i) => i < n)} />
              </Variant>
            ))}
          </Specimen>
          <Specimen
            id="stamp"
            name="DossierStamp"
            file="src/components/dossier/dossier-stamp.tsx"
            props={["stamp", "foot?", "rotate?", "className?"]}
            note="Selo adesivo metalizado, o mesmo das organizações (FoilSticker). Só o de lido é holográfico; o neutro é um azul bem leve."
          >
            {STAMPS.map((s) => (
              <Variant key={s.label} label={s.tone} className="bg-card p-6">
                <DossierStamp stamp={s} foot="Doc. 01" />
              </Variant>
            ))}
          </Specimen>
        </Group>

        <Group
          id="navegacao"
          index="02"
          title="Navegação"
          lead="Orelhas do papelão, divisórias das seções e o sumário (dentro da capa na primeira folha, depois na lateral da tela)."
        >
          <Specimen
            id="ear"
            name="Ear"
            file="src/components/dossier/dossier-tabs.tsx"
            props={["slot", "total", "side?", "active?", "label", "className", "onClick"]}
            note="Parte do papelão: mesma cor da capa (dossier-ear-outside) ou do verso (dossier-ear-inside)."
          >
            <Variant label="Fora · direita (capa fechada)" className="dossier-board mr-14 w-40" style={{ height: BOARD_H }}>
              <Ear slot={0} total={BOARD_EAR_SLOTS} active label={<span className="sr-only">{dossier.cover.code}</span>} onClick={noop} className="dossier-ear-outside" />
            </Variant>
            <Variant label="Dentro · direita (fundo da pasta)" className="dossier-board-inside mr-14 w-40" style={{ height: BOARD_H }}>
              <Ear slot={0} total={BOARD_EAR_SLOTS} label={dossier.cover.code} onClick={noop} className="dossier-ear-inside" />
            </Variant>
            <Variant label="Dentro · esquerda (verso da capa)" className="dossier-board-inside ml-14 w-40" style={{ height: BOARD_H }}>
              <Ear slot={0} total={BOARD_EAR_SLOTS} side="left" label={dossier.cover.code} onClick={noop} className="dossier-ear-inside" />
            </Variant>
          </Specimen>
          <Specimen
            id="tabs"
            name="DossierTabs + SheetEar"
            file="src/components/dossier/dossier-tabs.tsx"
            props={["sections", "activeSectionId?", "passed?", "doneIds?", "isCarried?", "closed?", "onSection", "section", "index", "side?", "done?", "dim?"]}
            note="A aba faz parte da folha (SheetEar), na frente e no verso, então vira e arrasta junto com ela; DossierTabs são os botões por cima. O número, cortado na diagonal, sai para fora do papelão. O título fica sobre a folha, gravado no papel, sempre em uma linha: a faixa cresce do meio da aba para os dois lados, sem depender do tamanho dela. A divisória é da primeira folha da seção, como em um fichário; as outras folhas da seção não têm aba. São sempre quatro posições do mesmo tamanho; com mais seções, elas se revezam."
          >
            <Variant label="Na pasta" className="h-auto">
              <TabsPlate withSheet />
            </Variant>
            <Variant label="Título longo: a faixa cresce, a aba não" className="h-auto">
              <TabsPlate withSheet longTitle />
            </Variant>
            <Variant label="Viradas: duas seções passadas à esquerda" className="h-auto">
              <div className="relative isolate" style={{ width: PANEL_W * 2 + TAB_NUM_W * 2, height: BOARD_H }}>
                <div className="absolute inset-y-0" style={{ left: PANEL_W + TAB_NUM_W, width: PANEL_W }}>
                  <div className="dossier-board-inside absolute inset-y-0" style={{ left: -PANEL_W, width: PANEL_W * 2 }} />
                  {[-PANEL_PAD_X - SHEET_W, PANEL_PAD_X].map((left) => (
                    <div
                      key={left}
                      className="absolute bg-card shadow-md"
                      style={{ top: SHEET_TOP, bottom: SHEET_BOTTOM, left, width: SHEET_W, zIndex: left < 0 ? LAYER.turned : LAYER.pile }}
                    >
                      {left > 0 ? (
                        <>
                          <SheetEar section={dossier.sections[2]} index={2} />
                          <DossierTabs
                            sections={dossier.sections}
                            activeSectionId={dossier.sections[2].id}
                            passed={2}
                            isCarried={(id) => dossier.sections.findIndex((s) => s.id === id) > 0 && id !== dossier.sections[3].id}
                            onSection={noop}
                          />
                        </>
                      ) : (
                        <SheetEar section={dossier.sections[1]} index={1} side="left" dim />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Variant>
            <Variant label="Explodida: sem a folha por cima" className="h-auto">
              <TabsPlate explode />
            </Variant>
          </Specimen>
          <Specimen
            id="sidebar"
            name="DossierSidebar"
            file="src/components/dossier/dossier-sidebar.tsx"
            props={["code", "sections", "sheets", "currentIndex", "readIds", "expandCurrent?", "onSelect", "tab?"]}
            note="A aba faz parte do sumário, em qualquer lugar. Na capa é só desenho; na lateral (tab) é o botão que abre e recolhe."
          >
            <Variant label="Na capa" className="mr-10">
              {sidebar(false)}
            </Variant>
            <Variant label="Lendo (títulos do atual)" className="mr-10">
              {sidebar(true)}
            </Variant>
          </Specimen>
          <Specimen
            id="dock"
            name="DossierDock"
            file="src/components/dossier/dossier-dock.tsx"
            props={["state", "onDismiss?", "className?", "children"]}
            note="Na borda esquerda da tela: depois da primeira folha virada, durante a leitura e sempre no celular. Recolhido mostra só a aba; aberto cobre a página, ou fica ao lado dela onde couber. Clique na aba."
          >
            <Variant label={dock === "open" ? "Aberto" : "Recolhido"} className="relative h-[30rem] w-[24rem] overflow-hidden border border-foreground/20">
              <DossierDock
                state={dock}
                className="absolute top-2 bottom-2"
              >
                {sidebar(false, {
                  expanded: dock === "open",
                  onToggle: () => setDock((d) => (d === "open" ? "tab" : "open")),
                })}
              </DossierDock>
            </Variant>
          </Specimen>
        </Group>

        <Group
          id="folhas"
          index="03"
          title="Folhas"
          lead="Cada documento é uma folha na pilha: a primeira página truncada (timbre, título, sumário, rodapé). A pilha e a virada de página só existem na composição."
        >
          <Specimen
            id="sheet"
            name="DossierSheet + ArticleCard"
            file="src/components/dossier/dossier-sheet.tsx · article-card.tsx"
            props={["labelledBy", "accent?", "titleId", "sheet", "index", "sectionTitle?", "author", "read", "stamp?", "onOpen"]}
            note="Os selos ficam colados sobre o cabeçalho: o do documento à esquerda, o de lido à direita."
          >
            {[
              { label: "Não lido, com intro e selo", sheet: first, read: false, stamp: STAMPS[1] },
              { label: "Lido", sheet: second, read: true, stamp: undefined },
              { label: "Lido e com selo", sheet: second, read: true, stamp: STAMPS.at(-1) },
            ].map(({ label, sheet, read, stamp }, i) => (
              <div key={label} className="max-w-full overflow-x-auto">
                <Variant label={label} style={{ height: BOARD_H - SHEET_TOP - SHEET_BOTTOM }}>
                  <div style={{ width: SHEET_W }} className="h-full">
                    <DossierSheet labelledBy={`anat-${sheet.id}`} accent={TRAIL_REACT.sections.find((s) => s.id === sheet.sectionId)?.color}>
                      <ArticleCard
                        titleId={`anat-${sheet.id}`}
                        sheet={sheet.data}
                        index={i}
                        sectionTitle={TRAIL_REACT.sections.find((s) => s.id === sheet.sectionId)?.title}
                        author={AUTHOR}
                        read={read}
                        stamp={stamp}
                        onOpen={noop}
                        onPrefetch={noop}
                      />
                    </DossierSheet>
                  </div>
                </Variant>
              </div>
            ))}
          </Specimen>
          <Specimen
            id="sheet-back"
            name="SheetBack"
            file="src/components/dossier/sheet-back.tsx"
            props={["index", "title", "read", "onBack"]}
            note="O verso da folha, visto à esquerda depois que ela vira. A página inteira é o botão que a traz de volta."
          >
            {[false, true].map((read) => (
              <Variant
                key={String(read)}
                label={read ? "Lido" : "Não lido"}
                style={{ width: SHEET_W, height: BOARD_H - SHEET_TOP - SHEET_BOTTOM }}
              >
                <SheetBack index={read ? 1 : 0} title={(read ? second : first).title} read={read} onBack={noop} />
              </Variant>
            ))}
          </Specimen>
          <Specimen
            id="paper"
            name="BlklightPaper"
            file="src/components/dossier/blklight-paper.tsx"
            props={["context", "as?", "className?", "contentClassName?"]}
            note="O papel padrão da plataforma: todas as folhas da pasta, e o documento enquanto carrega. O documento aberto usa o design do autor (ver OpenDocument)."
          >
            <div className="w-full max-w-[45rem]">
              <BlklightPaper as="article" context={{ author: AUTHOR, typeLabel: "Lição" }} contentClassName="p-8 md:p-10">
                <h2 className="mb-6 text-4xl font-bold">{first.title}</h2>
                <div
                  lang="pt-BR"
                  className="doc-prose font-serif"
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: lab mock HTML, authored in mock.ts
                  dangerouslySetInnerHTML={{ __html: ARTICLE_BODIES[first.id] ?? "" }}
                />
              </BlklightPaper>
            </div>
          </Specimen>
        </Group>

        <Group
          id="leitura"
          index="04"
          title="Leitura"
          lead="O foco põe o documento no fluxo da página, com o sumário à esquerda e as notas à direita. Enquanto o corpo carrega, os títulos do documento seguram o lugar."
        >
          <Specimen
            id="open-document"
            name="OpenDocument"
            file="src/components/dossier/open-document.tsx"
            props={["document"]}
            note="O documento aberto na trilha é o mesmo da página pública: papel, fonte, capa, timbre, tópicos e assinatura do autor."
          >
            <div className="w-full max-w-[45rem]">
              <OpenDocument document={DESIGNED} />
            </div>
          </Specimen>
          <Specimen
            id="skeleton"
            name="BodySkeleton"
            file="src/components/dossier/dossier-focus.tsx"
            props={["sheet"]}
          >
            <div className="w-full max-w-[45rem] bg-card p-10">
              <BodySkeleton sheet={first} />
            </div>
          </Specimen>
        </Group>

        <Group
          id="anotacoes"
          index="05"
          title="Anotações"
          lead="Marcador, papéis de nota na margem, o bolso no fundo da pasta e o quadro. As notas tomam a cor da aba da seção."
        >
          <Specimen
            id="marker"
            name="MarkerToggle"
            file="src/components/notes/marker-toggle.tsx"
            props={["color?"]}
            note="Liga o marcador de verdade (estado global do lab)."
          >
            <Variant label="Cor da seção" className="p-2">
              <MarkerToggle color={blue} />
            </Variant>
          </Specimen>
          <Specimen
            id="note-paper"
            name="NotePaper"
            file="src/components/notes/note-paper.tsx"
            props={["note", "label?", "lost?", "onChange", "onRemove", "onQuoteClick?"]}
          >
            <Variant label="Citação + comentário">
              <NotePaper note={NOTES.quoted} label="Doc. 02 · Fundamentos" onChange={noop} onRemove={noop} />
            </Variant>
            <Variant label="Solta">
              <NotePaper note={NOTES.loose} label="Estado e efeitos" onChange={noop} onRemove={noop} />
            </Variant>
            <Variant label="Trecho perdido">
              <NotePaper note={NOTES.lost} label="Doc. 08 · Padrões" lost onChange={noop} onRemove={noop} />
            </Variant>
            <Variant label="Sem aba">
              <NotePaper note={NOTES.neutral} onChange={noop} onRemove={noop} />
            </Variant>
          </Specimen>
          <Specimen
            id="pocket"
            name="NotesPocket"
            file="src/components/notes/notes-pocket.tsx"
            props={["groups", "pileTop", "onOpenBoard"]}
            note="Na pasta, a aba do bolso é desenhada por cima e cobre a parte de baixo das pilhas."
          >
            <Variant label="Na pasta: a aba cobre as pilhas">
              <PocketPlate groups={POCKET_GROUPS} flap />
            </Variant>
            <Variant label="Sem a aba: pilhas inteiras">
              <PocketPlate groups={POCKET_GROUPS} />
            </Variant>
            <Variant label="Vazio">
              <PocketPlate groups={[]} flap />
            </Variant>
          </Specimen>
          <Specimen
            id="pile"
            name="Pile"
            file="src/components/notes/notes-pocket.tsx"
            props={["group", "onOpen"]}
          >
            <Variant label="1, 2 e 3+ notas" className="dossier-board-inside p-8 pt-10">
              <ol className="flex w-[30rem] gap-3">
                <Pile group={pileGroup("Uma", blue, 1)} onOpen={noop} />
                <Pile group={pileGroup("Duas", amber, 2)} onOpen={noop} />
                <Pile group={pileGroup("Cinco", green, 5)} onOpen={noop} />
              </ol>
            </Variant>
          </Specimen>
          <Specimen
            id="board-card"
            name="BoardCard"
            file="src/components/notes/board-card.tsx"
            props={["note", "label"]}
            note="O papel no quadro: arrastar move, o canto redimensiona, clicar abre o NotePaper."
          >
            {[NOTES.quoted, NOTES.loose].map((n) => (
              <Variant key={n.id} label={n.anchor ? "Com citação" : "Só comentário"}>
                <div
                  className="background-texture h-44 w-60 text-[oklch(0.18_0_0)] shadow-[2px_4px_10px_rgb(0_0_0/0.25)]"
                  style={{ backgroundColor: n.color }}
                >
                  <BoardCard note={n} label={n.anchor ? "Doc. 02 · Fundamentos" : "Estado e efeitos"} />
                </div>
              </Variant>
            ))}
          </Specimen>
          <Specimen
            id="board"
            name="NotesBoard"
            file="src/components/notes/notes-board.tsx"
            props={["title", "scopeId", "groups", "tabs", "labelOf", "tabOf", "initialTab?", "onOpenDoc?", "onClose"]}
            note="Diálogo em tela cheia. Usa as notas guardadas do lab, então mudanças aqui aparecem em /lab/dossier."
          >
            <BoardLauncher />
          </Specimen>
        </Group>
      </main>
    </>
  );
}
