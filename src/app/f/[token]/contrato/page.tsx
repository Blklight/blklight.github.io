import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { DocumentBody } from "@/components/reader/document-body";
import {
  derivePaperDesign,
  documentParts,
} from "@/features/documents/document-read";
import type { PublicInvoice } from "@/features/invoices/types";
import { cn } from "@/lib/utils";
import type { ApiResponse } from "@/types/api.types";

interface Props {
  params: Promise<{ token: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("invoices.public");
  return { title: t("contract"), robots: { index: false, follow: false } };
}

/** Native fetch, not apiClient (server). Not cached: revoking the link must stop the read at once. */
async function getInvoiceContract(token: string) {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/v1/public/invoices/${encodeURIComponent(token)}`,
    { cache: "no-store" },
  );
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Failed to load invoice: ${res.status}`);
  return (
    ((await res.json()) as ApiResponse<PublicInvoice>).data?.contract ?? null
  );
}

/** The contract frozen in the quote or invoice, read in full on its own page. */
export default function InvoiceContractPage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <Suspense>
        <InvoiceContract params={params} />
      </Suspense>
    </main>
  );
}

async function InvoiceContract({ params }: Props) {
  const { token } = await params;
  const contract = await getInvoiceContract(token);
  if (!contract?.content) notFound();
  const t = await getTranslations("invoices.public");
  // The invoice keeps only the contract's text, not its paper: the platform's default face.
  const { fontClass } = derivePaperDesign({
    typography: "sans",
    paperStyle: null,
    paperTexture: null,
  });
  return (
    <>
      <Link
        href={`/f/${encodeURIComponent(token)}`}
        className="mb-6 inline-block font-mono text-xs uppercase tracking-wider underline underline-offset-4 print:hidden"
      >
        {t("backToDocument")}
      </Link>
      <article className="border border-foreground bg-background p-8 shadow-xl md:p-10">
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          {t("contract")}
        </p>
        <h1
          className={cn(
            "mb-6 text-3xl font-bold tracking-tight md:text-4xl",
            fontClass,
          )}
        >
          {contract.title}
        </h1>
        <DocumentBody
          parts={documentParts(contract.content)}
          className={fontClass}
        />
      </article>
    </>
  );
}
