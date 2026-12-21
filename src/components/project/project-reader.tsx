import type { ReactNode } from "react";
import {
  projectSections,
  projectSheet,
  safeSrc,
} from "@/features/project/project-read";
import type { DocumentFull } from "@/types/api.types";
import { Plate } from "./plate";
import { ProjectBlocks } from "./project-blocks";
import { ProjectShowcase } from "./project-showcase";

/** A published project, read as a showcase: its cover and sheet, then a section per band in the document. */
export function ProjectReader({
  document,
  fontClass,
  after,
}: {
  document: DocumentFull;
  fontClass: string;
  /** Under the last section: likes, the author's other work. */
  after?: ReactNode;
}) {
  const { opening, sections } = projectSections(document.content);
  const id = (i: number) => `secao-${i + 1}`;
  return (
    <ProjectShowcase
      title={document.title}
      abstract={document.abstract}
      byline={document.author.displayName || document.author.username}
      coverUrl={safeSrc(document.coverImageUrl)}
      sheet={projectSheet(document.projectSheet)}
      plates={sections.map((s, i) => ({ id: id(i), title: s.band.title }))}
      fontClass={fontClass}
    >
      {opening.length > 0 && (
        <div className="background-texture space-y-10 border-foreground border-b px-4 py-10 md:space-y-14 md:px-8 md:py-16">
          <ProjectBlocks blocks={opening} fontClass={fontClass} />
        </div>
      )}
      {sections.map((section, i) => (
        <Plate
          key={id(i)}
          id={id(i)}
          number={i + 1}
          band={section.band}
          fontClass={fontClass}
        >
          <ProjectBlocks blocks={section.blocks} fontClass={fontClass} />
        </Plate>
      ))}
      {after && <div className="px-4 py-10 md:px-8 md:py-14">{after}</div>}
    </ProjectShowcase>
  );
}
