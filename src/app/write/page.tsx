"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { TYPE_THEME } from "@/components/feed/cards/card-theme";
import { Navbar } from "@/components/navbar";
import { CornerBrackets } from "@/components/onboarding/corner-brackets";
import { RequireAuth } from "@/components/require-auth";
import type { Corner } from "@/components/ui/chamfer-utils";
import { FilletCard } from "@/components/ui/fillet-card";
import { MyBooks } from "@/features/books/editor/my-books";
import {
  DOCUMENT_KINDS,
  type DocumentKind,
} from "@/features/documents/document-kinds";
import { MyTrails } from "@/features/dossier/editor/my-trails";
import { cn } from "@/lib/utils";
import type { DocumentType } from "@/types/api.types";

// Contracts are created from /contracts, not in the publisher.
const KINDS = DOCUMENT_KINDS.filter((k) => k.type !== "contract");

/** Each kind keeps its own silhouette: which corners are cut, and how round the others are. */
const SHAPE: Record<DocumentType, { corners: Corner[]; rounded: number }> = {
  article: { corners: ["tr", "bl"], rounded: 2 },
  tutorial: { corners: ["br"], rounded: 20 },
  project: { corners: [], rounded: 0 },
  note: { corners: ["tr"], rounded: 8 },
  contract: { corners: [], rounded: 0 },
};

function KindCard({ kind }: { kind: DocumentKind }) {
  const t = useTranslations("kinds");
  const { icon: Icon, solid } = TYPE_THEME[kind.type];
  return (
    <FilletCard
      {...SHAPE[kind.type]}
      size="lg"
      radius={6}
      bordered={false}
      className={cn("h-full background-texture", solid)}
    >
      <Link
        href={`/write/${kind.slug}`}
        className="group flex h-full min-h-56 flex-col p-5 outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-current xl:min-h-72"
      >
        <Icon aria-hidden className="mb-4 size-7 shrink-0" strokeWidth={1.75} />
        <span className="relative mt-auto px-3 py-2.5">
          <CornerBrackets size="size-3" className="opacity-80" />
          <span className="block font-sans text-3xl font-bold tracking-tight">
            {t(`${kind.type}.label`)}
          </span>
        </span>
        <span className="mt-4 min-h-10 text-sm">
          {t(`${kind.type}.description`)}
        </span>
        <span className="mt-4 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider">
          {t(`${kind.type}.newLabel`)}
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      </Link>
    </FilletCard>
  );
}

export default function EscreverPage() {
  const t = useTranslations("write");
  return (
    <RequireAuth>
      <Navbar />
      <div className="px-4 md:px-8 py-10 animate-fade-in">
        <h1 className="font-sans text-4xl font-bold leading-none tracking-tighter md:text-5xl">
          {t("title")}
        </h1>
        <p className="mt-3 max-w-xl text-muted-foreground">{t("lead")}</p>

        <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {KINDS.map((kind) => (
            <li key={kind.slug}>
              <KindCard kind={kind} />
            </li>
          ))}
        </ul>

        <div className="mt-12 grid grid-cols-1 gap-10 xl:grid-cols-2">
          <MyTrails />
          <MyBooks />
        </div>
      </div>
    </RequireAuth>
  );
}
