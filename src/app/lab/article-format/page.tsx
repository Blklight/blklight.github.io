import type { JSONContent } from "@tiptap/core";
import { DM_Serif_Display, Playfair_Display } from "next/font/google";
import { Navbar } from "@/components/navbar";
import {
  ReadingMeta,
  ReadingTopics,
} from "@/components/reader/reading-context";
import { DocumentParts } from "@/components/reader/document-body";
import { documentParts } from "@/features/documents/document-read";
import { cn } from "@/lib/utils";
import type { DocumentFull } from "@/types/api.types";
import { FormatLab } from "./format-lab";
import "./proposal.css";

// Lab only: every block the editor makes, through the reader's real pipeline.

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});
const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif",
});

const text = (value: string, marks?: JSONContent["marks"]): JSONContent => ({
  type: "text",
  text: value,
  ...(marks ? { marks } : {}),
});
const p = (...content: JSONContent[]): JSONContent => ({
  type: "paragraph",
  content,
});
const h = (level: 1 | 2 | 3 | 4 | 5 | 6, value: string): JSONContent => ({
  type: "heading",
  attrs: { level },
  content: [text(value)],
});
const li = (...content: JSONContent[]): JSONContent => ({
  type: "listItem",
  content,
});

const BODY =
  "Todo texto começa torto. A primeira versão serve para descobrir o que se quer dizer; as seguintes, para dizer melhor. Revisar não é corrigir erros, é decidir de novo cada frase.";

const SPECIMEN: JSONContent = {
  type: "doc",
  content: [
    p(text(BODY)),
    p(
      text("Um parágrafo seguinte entra com recuo. Tem "),
      text("negrito", [{ type: "bold" }]),
      text(", "),
      text("itálico", [{ type: "italic" }]),
      text(", "),
      text("um link", [{ type: "link", attrs: { href: "#" } }]),
      text(", "),
      text("código inline", [{ type: "code" }]),
      text(", "),
      text("riscado", [{ type: "strike" }]),
      text(", "),
      text("sublinhado", [{ type: "underline" }]),
      text(" e "),
      text("um trecho marcado pelo autor", [{ type: "highlight" }]),
      text(". Paralelepípedo e inconstitucionalmente testam a hifenização."),
    ),
    p(
      text("Uma linha quebrada com Shift+Enter,"),
      { type: "hardBreak" },
      text("continua no mesmo parágrafo, sem recuo novo."),
    ),
    h(1, "Um título grande (h1) no meio do texto"),
    p(text(BODY)),
    h(2, "Um título de seção"),
    p(text(BODY)),
    p(text(BODY)),
    h(2, "Título seguido de subtítulo"),
    h(3, "O subtítulo logo abaixo"),
    p(text(BODY)),
    h(3, "Um subtítulo sozinho"),
    p(text(BODY)),
    h(4, "Título 4"),
    p(text(BODY)),
    h(5, "Título 5"),
    p(text(BODY)),
    h(6, "Título 6"),
    p(text(BODY)),
    { type: "paragraph" },
    h(2, "Com um Enter a mais antes deste título"),
    p(text("O parágrafo vazio acima é o que o autor cria com um Enter extra.")),
    h(2, "Listas"),
    p(text("Uma lista logo depois de um parágrafo:")),
    {
      type: "bulletList",
      content: [
        li(p(text("Recuo ou espaço entre parágrafos, nunca os dois."))),
        li(
          p(text("Um item com sublista:")),
          {
            type: "bulletList",
            content: [
              li(p(text("primeiro subitem"))),
              li(p(text("segundo subitem"))),
            ],
          },
        ),
        li(p(text("Títulos com mais espaço acima do que abaixo."))),
      ],
    },
    {
      type: "orderedList",
      attrs: { start: 1 },
      content: [
        li(p(text("Escolha a fonte."))),
        li(p(text("Teste na medida real."))),
        li(p(text("Leia no celular."))),
      ],
    },
    p(text(BODY)),
    h(2, "Citação"),
    {
      type: "blockquote",
      content: [
        p(text("A tipografia existe para honrar o conteúdo.")),
        p(text("— Robert Bringhurst")),
      ],
    },
    p(text("Depois de uma citação, o parágrafo volta sem recuo.")),
    h(2, "Código e imagem"),
    {
      type: "codeBlock",
      content: [text(".doc-prose p {\n  text-indent: 1.5em;\n}")],
    },
    {
      type: "codeBlock",
      attrs: { language: "ts" },
      content: [
        text(
          'export function readingMinutes(words: number) {\n  return Math.max(1, Math.round(words / 200));\n}',
        ),
      ],
    },
    p(text(BODY)),
    { type: "image", attrs: { src: "/blklight-seo.jpg", alt: "" } },
    p(text("Um parágrafo depois da imagem.")),
    {
      type: "paragraph",
      attrs: { textAlign: "center" },
      content: [text("Um parágrafo centralizado pelo autor.")],
    },
    {
      type: "paragraph",
      attrs: { textAlign: "right" },
      content: [text("E um alinhado à direita.")],
    },
    {
      type: "paragraph",
      attrs: { textAlign: "justify" },
      content: [text(BODY)],
    },
    { type: "horizontalRule" },
    p(text("Depois do divisor, o último parágrafo. Fim da amostra.")),
  ],
};

// Only the fields ReadingMeta and ReadingTopics read.
const FAKE = {
  typeName: "article",
  publishedAt: "2026-11-22T12:00:00.000Z",
  updatedAt: "2026-11-22T12:00:00.000Z",
  content: SPECIMEN,
  category: { id: "c", slug: "literatura", name: "Literatura" },
  tags: [
    { id: "t1", slug: "revisao", name: "revisão" },
    { id: "t2", slug: "escrita", name: "escrita" },
  ],
} as unknown as DocumentFull;

export default function ArticleFormatLab() {
  return (
    <div className={cn(playfair.variable, dmSerif.variable)}>
      <Navbar />
      <FormatLab
        body={<DocumentParts parts={documentParts(SPECIMEN)} />}
        meta={<ReadingMeta document={FAKE} paper={null} />}
        topics={<ReadingTopics document={FAKE} paper={null} />}
      />
    </div>
  );
}
