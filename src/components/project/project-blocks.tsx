import { DocumentParts } from "@/components/reader/document-body";
import type { ProjectBlock } from "@/features/project/project-read";
import { PlateColumns, PlateQuote, PlateStats, PlateText } from "./plate";
import { PlateGallery } from "./plate-gallery";

/** A section's blocks: the document's own text as an article's, a project's blocks as the showcase draws them. */
export function ProjectBlocks({
  blocks,
  fontClass,
}: {
  blocks: ProjectBlock[];
  fontClass: string;
}) {
  return blocks.map((block, i) => {
    // biome-ignore-start lint/suspicious/noArrayIndexKey: blocks are positional and never reorder
    switch (block.kind) {
      case "parts":
        return (
          <PlateText key={i} fontClass={fontClass}>
            <DocumentParts parts={block.parts} />
          </PlateText>
        );
      case "gallery":
        return block.images.length ? (
          <PlateGallery
            key={i}
            images={block.images}
            layout={block.layout}
            ratio={block.ratio}
            frame={block.frame}
          />
        ) : null;
      case "stats":
        return block.items.length ? (
          <PlateStats key={i} items={block.items} />
        ) : null;
      case "quote":
        return block.text ? (
          <PlateQuote key={i} text={block.text} cite={block.cite} />
        ) : null;
      case "columns":
        return (
          <PlateColumns key={i}>
            {block.columns.map((column, c) => (
              <div key={c} className="space-y-10">
                <ProjectBlocks blocks={column} fontClass={fontClass} />
              </div>
            ))}
          </PlateColumns>
        );
      default:
        return null;
    }
    // biome-ignore-end lint/suspicious/noArrayIndexKey: blocks are positional and never reorder
  });
}
