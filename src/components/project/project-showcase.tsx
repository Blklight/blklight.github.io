import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { typeTheme } from "@/components/feed/cards/card-theme";
import { ContentsPanel } from "@/components/reader/contents-panel";
import { cn } from "@/lib/utils";
import type { ProjectSheet } from "./project-types";

const LABEL = "font-mono text-xs uppercase tracking-widest";
const FIELD =
  "font-mono text-[0.62rem] uppercase tracking-[0.18em] text-muted-foreground";

/** The fact sheet, printed like the reader's contents: grained paper, mono labels, an engraved plate. */
function Sheet({ sheet, title }: { sheet: ProjectSheet; title: string }) {
  const t = useTranslations("project");
  const rows: [string, ReactNode][] = [];
  if (sheet.role) rows.push([t("sheet.role"), sheet.role]);
  if (sheet.client) rows.push([t("sheet.client"), sheet.client]);
  if (sheet.year) rows.push([t("sheet.year"), sheet.year]);
  if (sheet.status) rows.push([t("sheet.status"), t(`status.${sheet.status}`)]);
  if (sheet.tools?.length)
    rows.push([
      t("sheet.tools"),
      <ul key="tools" className="flex flex-wrap gap-1">
        {sheet.tools.map((tool) => (
          <li
            key={tool}
            className="rounded-[0.25rem] bg-foreground/5 px-1.5 py-0.5 font-mono text-xs shadow-[inset_0_1px_2px_rgb(0_0_0/0.12)]"
          >
            {tool}
          </li>
        ))}
      </ul>,
    ]);
  if (sheet.links?.length)
    rows.push([
      t("sheet.links"),
      <ul key="links" className="space-y-1">
        {sheet.links.map((link) => (
          <li key={link.url}>
            <a
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              {link.label}
              <ArrowUpRight aria-hidden className="size-3.5" />
            </a>
          </li>
        ))}
      </ul>,
    ]);

  return (
    <ContentsPanel
      title={t("sheet.title")}
      meta={[t("label"), sheet.year].filter(Boolean).join(" · ")}
      footer={title}
      className="max-w-none"
    >
      <dl className="divide-y divide-foreground/10">
        {rows.map(([label, value]) => (
          <div key={label} className="space-y-1.5 py-2.5 first:pt-0">
            <dt className={FIELD}>{label}</dt>
            <dd className="text-sm leading-snug">{value}</dd>
          </div>
        ))}
      </dl>
    </ContentsPanel>
  );
}

/**
 * A project, read as a showcase rather than on paper: the title and its fact sheet, the cover whole, an index of the
 * plates, then the plates themselves. Titles follow the document's typeface, as an article's do.
 */
export function ProjectShowcase({
  title,
  abstract,
  byline,
  coverUrl,
  coverAlt,
  sheet,
  plates,
  fontClass,
  children,
}: {
  title: string;
  abstract?: string | null;
  byline?: ReactNode;
  coverUrl?: string | null;
  coverAlt?: string;
  sheet: ProjectSheet;
  /** For the index: each plate's anchor and title. */
  plates: { id: string; title: string }[];
  /** The document's typeface class, from its design. */
  fontClass: string;
  children: ReactNode;
}) {
  const t = useTranslations("project");
  return (
    <article className="border-foreground border-t bg-background">
      <header className="grid border-foreground border-b lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)]">
        <div className="background-texture relative flex flex-col justify-between gap-12 px-4 py-10 md:px-8 md:py-14">
          {/* The type's ink as a printed edge down the cover, as a dossier's spine. */}
          <span
            aria-hidden
            className={cn(
              typeTheme("project").solid,
              "background-texture absolute inset-y-0 left-0 w-1.5 md:w-2",
            )}
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span
              className={cn(
                LABEL,
                typeTheme("project").solid,
                "background-texture px-2 py-1",
              )}
            >
              {t("label")}
            </span>
            {sheet.year && (
              <span className={cn(LABEL, "text-muted-foreground")}>
                {sheet.year}
              </span>
            )}
          </div>
          <div>
            <h1
              data-doc-title
              className={cn(
                fontClass,
                "max-w-[16ch] text-balance font-bold text-5xl leading-[0.92] tracking-tight md:text-7xl xl:text-8xl",
              )}
            >
              {title}
            </h1>
            {abstract && (
              <p
                className={cn(
                  fontClass,
                  "mt-8 max-w-[52ch] border-foreground border-l-2 pl-4 text-pretty text-xl leading-relaxed",
                )}
              >
                {abstract}
              </p>
            )}
          </div>
          <div
            className={cn(
              LABEL,
              "flex flex-wrap items-baseline justify-between gap-4 border-foreground border-t pt-4",
            )}
          >
            <span>{byline}</span>
            {plates.length > 0 && (
              <span>
                <span className="font-pixel text-base tabular-nums">
                  {String(plates.length).padStart(2, "0")}
                </span>{" "}
                {t("plates")}
              </span>
            )}
          </div>
        </div>
        <div className="reader-desk border-foreground border-t p-4 md:p-6 lg:border-t-0 lg:border-l">
          <Sheet sheet={sheet} title={title} />
        </div>
      </header>

      {coverUrl && (
        // Whole, whatever its shape: a poster or a phone screen is not cropped to the page's width.
        <div className="reader-desk flex justify-center border-foreground border-b">
          {/* biome-ignore lint/performance/noImgElement: the author's own address, from any host */}
          <img
            src={coverUrl}
            alt={coverAlt ?? ""}
            className="block max-h-[80svh] w-auto max-w-full object-contain"
          />
        </div>
      )}

      {plates.length > 1 && (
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
          <ol className="flex min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
            {plates.map((plate, i) => (
              <li
                key={plate.id}
                className="min-w-36 flex-1 border-foreground border-r last:border-r-0"
              >
                <a
                  href={`#${plate.id}`}
                  className={cn(
                    "group/index flex h-full flex-col justify-between gap-3 px-4 py-3 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-foreground focus-visible:-outline-offset-4 motion-reduce:transition-none",
                    "hover:bg-magenta-400 hover:text-dark",
                  )}
                >
                  <span className="font-pixel text-2xl tabular-nums leading-none">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-xs uppercase leading-snug tracking-wider">
                    {plate.title}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      {children}
    </article>
  );
}
