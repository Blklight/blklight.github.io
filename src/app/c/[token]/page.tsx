import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ContractPaper } from "@/features/contracts/components/contract-paper";
import { ContractSeal } from "@/features/contracts/components/contract-seal";
import { ContractSign } from "@/features/contracts/components/contract-sign";
import {
  getPublicContract,
  getSeal,
} from "@/features/contracts/public-api.server";

interface Props {
  params: Promise<{ token: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("contracts.public");
  // Private link: never indexed, title stays generic.
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

// Print: the paper is the page. No page margin, no frame; the sheet's padding
// repeats on every page (clone), and flat tones replace tiled textures, which
// show seams in PDFs. Backgrounds print without "Background graphics"
// (print-color-adjust). Contracts are printed on pure white paper, page
// included, so a margin the browser keeps does not show.
const PRINT = `@media print {
  @page { size: A4; margin: 0; }
  html, .contract-paper { background: #fff !important; }
  html, html * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body, .main-background { background: transparent !important; }
  .main-background { padding: 0 !important; min-height: 0 !important; }
  [data-sonner-toaster] { display: none; }
  .contract-paper { border: 0 !important; overflow: visible !important; }
  .contract-sheet { padding: 16mm 18mm !important; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
  .contract-paper .background-texture { background-image: none !important; }
}`;

/** The client's link: reads the frozen copy (never the live document), signs or declines. */
export default function PublicContractPage({ params }: Props) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 print:p-0">
      <style>{PRINT}</style>
      <Suspense>
        <Contract params={params} />
      </Suspense>
    </main>
  );
}

async function Contract({ params }: Props) {
  const { token } = await params;
  const view = await getPublicContract(token);
  if (!view) notFound();
  const seal = view.seal ? await getSeal(view.seal.code) : null;
  return (
    <ContractPaper snapshot={view.snapshot} signatures={view.signatures}>
      <ContractSign token={token} view={view} />
      {seal && <ContractSeal seal={seal} />}
    </ContractPaper>
  );
}
