import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ContractPaper } from "@/features/contracts/components/contract-paper";
import { CONTRACT_PRINT_CSS } from "@/features/contracts/print";
import { EMPTY_FIELDS } from "@/features/contracts/state";
import type { PublicInvoice } from "@/features/invoices/types";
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

/** The contract frozen in the quote or invoice, on the same paper as the contract's own link. */
export default function InvoiceContractPage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 print:p-0">
      <style>{CONTRACT_PRINT_CSS}</style>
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
  return (
    <>
      <Link
        href={`/f/${encodeURIComponent(token)}`}
        className="mb-6 inline-block font-mono text-xs uppercase tracking-wider underline underline-offset-4 print:hidden"
      >
        {t("backToDocument")}
      </Link>
      <ContractPaper
        snapshot={{
          title: contract.title,
          content: contract.content,
          // Invoices sent before carry only the text: the platform's plain face, no parties.
          style: contract.style ?? null,
          author: contract.author ?? { username: "", displayName: null },
          organization: contract.organization ?? null,
          fields: contract.fields ?? EMPTY_FIELDS,
        }}
      />
    </>
  );
}
