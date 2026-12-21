import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { typeTheme } from "@/components/feed/cards/card-theme";
import { cn } from "@/lib/utils";
import type { ProjectSheet } from "./project-types";

const LABEL = "font-mono text-xs uppercase tracking-widest";

/** The fact sheet: one ruled row per field the author filled. */
function Sheet({ sheet }: { sheet: ProjectSheet }) {
  const t = useTranslations("project.sheet");
  const ts = useTranslations("project.status");
  const rows: [string, ReactNode][] = [];
  if (sheet.role) rows.push([t("role"), sheet.role]);
  if (sheet.client) rows.push([t("client"), sheet.client]);
  if (sheet.year) rows.push([t("year"), sheet.year]);
  if (sheet.status) rows.push([t("status"), ts(sheet.status)]);
  if (sheet.tools?.length)
    rows.push([
      t("tools"),
      <ul key="tools" className="flex flex-wrap gap-1.5">
        {sheet.tools.map((tool) => (
          <li
            key={tool}
            className="border border-foreground px-1.5 py-0.5 font-mono text-xs"
          >
            {tool}
          </li>
        ))}
      </ul>,
    ]);
  if (sheet.links?.length)
    rows.push([
      t("links"),
      <ul key="links" className="space-y-1">
        {sheet.links.map((link) => (
          <li key={link.url}>
            <a
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              {link.label}
              <ArrowUpRight aria-hidden className="size-3.5" />
            </a>
          </li>
        ))}
      </ul>,
    ]);

  return (
    <dl className="divide-y divide-foreground">
      {rows.map(([label, value]) => (
        <div
          key={label}
          className="grid grid-cols-[7rem_minmax(0,1fr)] gap-4 px-5 py-3.5 md:px-6"
        >
          <dt className={cn(LABEL, "pt-0.5 text-muted-foreground")}>{label}</dt>
          <dd className="text-sm">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * A project, read as a showcase rather than on paper: the title and its fact sheet, the cover across the page, an
 * index of the plates, then the plates themselves.
 */
export function ProjectShowcase({
  title,
  abstract,
  byline,
  coverUrl,
  coverAlt,
  sheet,
  plates,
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
  children: ReactNode;
}) {
  const t = useTranslations("project");
  const theme = typeTheme("project");
  return (
    <article className="border-foreground border-t bg-background">
      <header className="grid border-foreground border-b lg:grid-cols-[minmax(0,1fr)_minmax(22rem,28rem)]">
        <div className="flex flex-col justify-between gap-10 px-4 py-10 md:px-8 md:py-14">
          <span className={cn(LABEL, theme.solid, "self-start px-2 py-1")}>
            {t("label")}
          </span>
          <div>
            <h1 className="max-w-[18ch] text-balance font-bold font-mono text-5xl leading-[0.95] tracking-tight md:text-7xl">
              {title}
            </h1>
            {abstract && (
              <p className="mt-6 max-w-[52ch] text-pretty text-lg leading-relaxed">
                {abstract}
              </p>
            )}
          </div>
          {byline && <div className={LABEL}>{byline}</div>}
        </div>
        <div className="border-foreground border-t lg:border-t-0 lg:border-l">
          <p
            className={cn(
              LABEL,
              "border-foreground border-b px-5 py-3 font-bold md:px-6",
            )}
          >
            {t("sheet.title")}
          </p>
          <Sheet sheet={sheet} />
        </div>
      </header>

      {coverUrl && (
        // Whole, whatever its shape: a poster or a phone screen is not cropped to the page's width.
        <div className="flex justify-center border-foreground border-b bg-foreground/5">
          {/* biome-ignore lint/performance/noImgElement: the author's own address, from any host */}
          <img
            src={coverUrl}
            alt={coverAlt ?? ""}
            className="block max-h-[80svh] w-auto max-w-full object-contain"
          />
        </div>
      )}

      {plates.length > 1 && (
        <nav aria-label={t("plates")} className="border-foreground border-b">
          <ol className="flex overflow-x-auto [scrollbar-width:thin]">
            {plates.map((plate, i) => (
              <li
                key={plate.id}
                className="shrink-0 border-foreground border-r last:border-r-0"
              >
                <a
                  href={`#${plate.id}`}
                  className="flex h-12 items-center gap-3 px-4 font-mono text-sm hover:bg-foreground hover:text-background md:px-6"
                >
                  <span className="font-pixel text-lg tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {plate.title}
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
