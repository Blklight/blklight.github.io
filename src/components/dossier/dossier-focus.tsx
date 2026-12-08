"use client";

import { X } from "lucide-react";
import {
  type ReactNode,
  Suspense,
  use,
  useEffect,
  useRef,
  useState,
} from "react";
import { ClientDocumentParts } from "@/components/reader/client-code";
import { Skeleton } from "@/components/ui/skeleton";
import type { DossierBody, DossierSheetData } from "@/features/dossier/types";
import { cn } from "@/lib/utils";
import { DOC_TITLE } from "./article-card";

function Body({ promise }: { promise: Promise<DossierBody> }) {
  const body = use(promise);
  if (typeof body !== "string")
    return (
      <div lang="pt-BR" className="doc-prose font-serif">
        <ClientDocumentParts parts={body} />
      </div>
    );
  return (
    <div
      lang="pt-BR"
      className="doc-prose font-serif"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: lab mock HTML, authored in mock.ts
      dangerouslySetInnerHTML={{ __html: body }}
    />
  );
}

export function BodySkeleton({ sheet }: { sheet: DossierSheetData }) {
  return (
    <div aria-busy="true" className="space-y-6">
      <output className="sr-only">Carregando documento</output>
      {sheet.headings.map((h) => (
        <div key={h.id} className="space-y-2">
          <p
            className={cn(
              "font-semibold text-muted-foreground/60",
              h.level === 2 ? "text-2xl" : "text-xl",
            )}
          >
            {h.text}
          </p>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      ))}
    </div>
  );
}

/**
 * Reading mode: the document in the page flow (the page scrolls), centered
 * like an article (same 720px paper); the index is pinned to the screen's left
 * edge under the navbar. Not a dialog.
 * `bodyPromise` must be stable per sheet (cached loader), since `use()` suspends on it.
 */
export function DossierFocus({
  sheet,
  bodyPromise,
  renderDocument,
  sidebar,
  onClose,
  onOpenIndex,
  aside,
  actions,
}: {
  sheet: DossierSheetData;
  bodyPromise: Promise<DossierBody>;
  renderDocument: (parts: { title: ReactNode; body: ReactNode }) => ReactNode;
  sidebar: ReactNode;
  onClose: () => void;
  /** Small screens: opens the index drawer. */
  onOpenIndex: () => void;
  /** Right column, next to the document; gets the document's root element. */
  aside?: (root: HTMLElement | null) => ReactNode;
  /** Extra buttons next to "Voltar à pasta". */
  actions?: ReactNode;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [root, setRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="relative z-10 grid gap-8 pb-24 lg:grid-cols-[minmax(20rem,1fr)_45rem_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <div className="fixed top-[calc(3.5625rem+0.5rem)] bottom-4 left-4 z-20">
          {sidebar}
        </div>
      </aside>
      <div className="min-w-0 px-4 lg:px-0">
        <div className="sticky top-12 z-20 flex justify-between pt-6 pb-3 lg:top-[3.5625rem] lg:justify-end">
          <button
            type="button"
            onClick={onOpenIndex}
            className="border border-foreground bg-background px-3 py-1.5 font-mono text-[0.68rem] uppercase tracking-widest shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring lg:hidden"
          >
            ☰ Sumário
          </button>
          <div className="flex gap-2">
            {actions}
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-2 bg-foreground px-3 py-1.5 font-mono text-[0.68rem] uppercase tracking-widest text-background shadow-md hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X className="size-3.5" aria-hidden />
              Voltar à pasta
              <kbd className="hidden opacity-60 sm:inline">Esc</kbd>
            </button>
          </div>
        </div>
        <div ref={setRoot}>
          {renderDocument({
            title: (
              <h1
                ref={titleRef}
                tabIndex={-1}
                className={cn(DOC_TITLE, "focus:outline-none")}
              >
                {sheet.title}
              </h1>
            ),
            body: (
              <Suspense fallback={<BodySkeleton sheet={sheet} />}>
                <Body promise={bodyPromise} />
              </Suspense>
            ),
          })}
        </div>
      </div>
      <div className="relative min-w-0">{aside?.(root)}</div>
    </div>
  );
}
