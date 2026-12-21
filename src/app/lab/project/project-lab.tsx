"use client";

import { useState } from "react";
import { Navbar } from "@/components/navbar";
import { Plate, PlateColumns, PlateQuote, PlateStats, PlateText } from "@/components/project/plate";
import { PlateGallery } from "@/components/project/plate-gallery";
import { ProjectShowcase } from "@/components/project/project-showcase";
import { PLATE_TONES, type PlateBand } from "@/components/project/project-types";
import { ClientCode } from "@/components/reader/client-code";
import { codeBlockOptions } from "@/features/documents/code-block-node";
import { FONT_OPTIONS } from "@/components/document/constants";
import { cn } from "@/lib/utils";
import { type Block, PROJECTS } from "./fixtures";

// Lab only: the showcase over fixed data, and the first plate's band to play with.

function BlockView({ block, font }: { block: Block; font: string }) {
  switch (block.kind) {
    case "text":
      return (
        <PlateText heading={block.heading} fontClass={font}>
          {block.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </PlateText>
      );
    case "gallery":
      return <PlateGallery images={block.images} layout={block.layout} ratio={block.ratio} frame={block.frame} />;
    case "stats":
      return <PlateStats items={block.items} />;
    case "quote":
      return <PlateQuote text={block.text} cite={block.cite} />;
    case "columns":
      return (
        <PlateColumns>
          {block.blocks.map((inner, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed lab data
            <BlockView key={i} block={inner} font={font} />
          ))}
        </PlateColumns>
      );
    case "code":
      return (
        <div className="max-w-3xl group-data-[align=center]/plate:mx-auto">
          <ClientCode code={block.code} language={block.language} options={codeBlockOptions(undefined)} />
        </div>
      );
  }
}

const CHIP = "border border-foreground px-2 py-1 font-mono text-xs uppercase tracking-wider";

function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex flex-wrap items-center gap-1">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden className="mr-1 font-mono text-[0.65rem] uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className={cn(CHIP, value === option ? "bg-foreground text-background" : "bg-background hover:bg-foreground/10")}
        >
          {option}
        </button>
      ))}
    </fieldset>
  );
}

export function ProjectLab() {
  const [key, setKey] = useState(PROJECTS[0].key);
  const project = PROJECTS.find((p) => p.key === key) ?? PROJECTS[0];
  const [first, setFirst] = useState<Partial<PlateBand>>({});
  const [font, setFont] = useState<(typeof FONT_OPTIONS)[number]["id"]>("serif");
  const fontClass = FONT_OPTIONS.find((f) => f.id === font)?.family ?? "font-sans";
  const plates = project.plates.map((plate, i) => ({
    ...plate,
    id: `prancha-${i + 1}`,
    band: i === 0 ? { ...plate.band, ...first } : plate.band,
  }));

  return (
    <>
      <Navbar />
      <div className="sticky top-12 z-30 flex flex-wrap items-center gap-x-6 gap-y-2 border-foreground border-b bg-background/95 px-4 py-2 md:px-8">
        <Choice
          label="Projeto"
          options={PROJECTS.map((p) => p.key)}
          value={key}
          onChange={(next) => {
            setKey(next);
            setFirst({});
          }}
        />
        <Choice label="Fonte" options={FONT_OPTIONS.map((f) => f.id)} value={font} onChange={setFont} />
        <Choice label="Faixa 1 · tom" options={PLATE_TONES} value={plates[0].band.tone} onChange={(tone) => setFirst((f) => ({ ...f, tone }))} />
        <Choice
          label="imagem"
          options={["sem", "com"] as const}
          value={plates[0].band.imageUrl ? "com" : "sem"}
          onChange={(v) => setFirst((f) => ({ ...f, imageUrl: v === "com" ? project.cover.src : null }))}
        />
        <Choice label="alinhar" options={["left", "center"] as const} value={plates[0].band.align} onChange={(align) => setFirst((f) => ({ ...f, align }))} />
        <Choice
          label="textura"
          options={["sim", "não"] as const}
          value={plates[0].band.texture === false ? "não" : "sim"}
          onChange={(v) => setFirst((f) => ({ ...f, texture: v === "sim" }))}
        />
        <Choice label="altura" options={["low", "high"] as const} value={plates[0].band.size} onChange={(size) => setFirst((f) => ({ ...f, size }))} />
      </div>
      <ProjectShowcase
        key={project.key}
        title={project.title}
        abstract={project.abstract}
        byline={project.author}
        coverUrl={project.cover.src}
        coverAlt={project.cover.alt}
        sheet={project.sheet}
        plates={plates.map((p) => ({ id: p.id, title: p.band.title }))}
        fontClass={fontClass}
      >
        {plates.map((plate, i) => (
          <Plate key={plate.id} id={plate.id} number={i + 1} band={plate.band} fontClass={fontClass}>
            {plate.blocks.map((block, b) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: fixed lab data
              <BlockView key={b} block={block} font={fontClass} />
            ))}
          </Plate>
        ))}
      </ProjectShowcase>
    </>
  );
}
