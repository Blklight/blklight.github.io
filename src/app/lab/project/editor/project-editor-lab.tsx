"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { FONT_OPTIONS } from "@/components/document/constants";
import { EditorDialogs } from "@/components/escrever/editor/editor-dialogs";
import { Choice } from "@/components/escrever/project/block-frame";
import { ProjectCanvas } from "@/components/escrever/project/project-canvas";
import {
  PROJECT_EXTENSIONS,
  PROJECT_INSERT_GROUPS,
} from "@/components/escrever/project/project-extensions";
import type { DocumentFormValues } from "@/components/escrever/use-document-form";
import { useDocumentTiptap } from "@/components/escrever/use-document-tiptap";
import { typeTheme } from "@/components/feed/cards/card-theme";
import { Navbar } from "@/components/navbar";
import { cn } from "@/lib/utils";

// Lab only: the project editor over fixed content, nothing saved.

const IMG = (name: string) => `/lab/project/${name}.webp`;
const p = (text: string) => ({
  type: "paragraph",
  content: [{ type: "text", text }],
});
const plate = (title: string, attrs: Record<string, unknown> = {}) => ({
  type: "plate",
  attrs: { title, tone: "tinta", align: "left", size: "low", texture: true, ...attrs },
});

const CONTENT = {
  type: "doc",
  content: [
    plate("O problema", { tone: "papel", size: "high" }),
    p("Plataformas de escrita tratam todo texto do mesmo jeito: uma coluna, uma fonte, um botão de publicar. Para quem estuda design e desenvolvimento, isso apaga justamente o que se quer mostrar."),
    p("O Blklight parte de outra ideia: cada texto é um objeto impresso que o autor desenha."),
    plate("O papel", { tone: "amarelo", size: "high" }),
    {
      type: "plateGallery",
      attrs: {
        layout: "wide",
        frame: "none",
        ratio: "16 / 10",
        images: [{ src: IMG("leitura"), alt: "Tutorial aberto no papel", caption: "A leitura acontece num papel, com cabeçalho, assinatura e grifos." }],
      },
    },
    plate("Telas"),
    {
      type: "plateGallery",
      attrs: {
        layout: "2",
        frame: "browser",
        ratio: "16 / 10",
        images: [
          { src: IMG("caderno"), alt: "Caderno", caption: "Caderno", url: "blklight.dev/caderno" },
          { src: IMG("trilha"), alt: "Mesa da trilha", caption: "Mesa da trilha", url: "blklight.dev/trails/nova" },
          { src: IMG("editor"), alt: "Editor", caption: "Editor", url: "blklight.dev/edit" },
          { src: IMG("leitura-escura"), alt: "Leitura no tema escuro", caption: "Tema escuro", url: "blklight.dev/ana/tipos" },
        ],
      },
    },
    plate("Arquitetura", { tone: "papel" }),
    {
      type: "plateColumns",
      content: [
        { type: "plateColumn", content: [p("O documento é um JSON do editor. A mesma árvore vira papel na leitura, folha no dossiê e página no livro.")] },
        {
          type: "plateColumn",
          content: [{ type: "codeBlock", attrs: { language: "typescript" }, content: [{ type: "text", text: "export function documentParts(content: JSONContent) {\n  return content.content?.map(toPart) ?? [];\n}" }] }],
        },
      ],
    },
    { type: "plateQuote", attrs: { text: "Quando todo site usa o mesmo grid, a identidade passa a morar só no logotipo.", cite: "Ana Ribeiro, entrevista" } },
    plate("Resultado", { tone: "magenta", size: "high", imageUrl: IMG("caderno") }),
    {
      type: "plateStats",
      attrs: { items: [{ value: "85,5", label: "Nota no questionário SUS" }, { value: "3", label: "Tipos de documento" }, { value: "12", label: "Apps na plataforma" }] },
    },
    { type: "paragraph" },
  ],
};

const CHIP = "border border-foreground px-2 py-1 font-mono text-xs uppercase tracking-wider";

export function ProjectEditorLab() {
  const form = useForm<DocumentFormValues>({
    defaultValues: {
      title: "Blklight",
      subtitle: "Um hub criativo e de aprendizado onde cada texto é um objeto impresso que o autor desenha.",
      projectSheet: { role: "Design e desenvolvimento", year: "2018 – 2026", status: "inProgress", tools: ["Next.js", "React", "Fastify"] },
    },
  });
  const [cover, setCover] = useState<string | null>(IMG("trilha"));
  const [font, setFont] = useState<(typeof FONT_OPTIONS)[number]["id"]>("serif");
  const [link, setLink] = useState(false);
  const editor = useDocumentTiptap({
    content: CONTENT,
    placeholder: "Escreva, ou digite / para pôr uma seção, galeria, números…",
    extensions: PROJECT_EXTENSIONS,
    groups: PROJECT_INSERT_GROUPS,
  });
  if (!editor) return null;
  const fontClass = FONT_OPTIONS.find((f) => f.id === font)?.family ?? "font-sans";

  return (
    <>
      <Navbar />
      <ProjectCanvas
        editor={editor}
        control={form.control}
        fontClass={fontClass}
        typography={font}
        byline="Ultimate Mercer"
        coverUrl={cover}
        onCoverChange={setCover}
        onShowLinkModal={() => setLink(true)}
        bar={
          <>
            <span className={cn(CHIP, typeTheme("project").solid, "background-texture border-transparent")}>Projeto</span>
            <span className={CHIP}>Rascunho</span>
            <Choice label="Fonte" options={FONT_OPTIONS.map((f) => f.id)} value={font} onChange={setFont} name={(o) => o} />
            <span className="ml-auto font-mono text-xs text-muted-foreground">lab · nada é salvo</span>
          </>
        }
      />
      <EditorDialogs
        editor={editor}
        linkOpen={link}
        onLinkClose={() => setLink(false)}
        coverOpen={false}
        onCoverClose={() => {}}
        onCoverSubmit={setCover}
      />
    </>
  );
}
