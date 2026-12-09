"use client";

import { FileSignature } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Navbar } from "@/components/navbar";
import { TextureOverlay } from "@/components/ui/texture-overlay";
import { ContractRow } from "@/features/contracts/components/contract-row";
import { useContracts, useContractsToSign } from "@/features/contracts/queries";
import {
  ActionStatus,
  PageHeader,
  PRIMARY,
  PrimaryArrow,
  useActionStatus,
} from "@/features/invoices/components/ui";

/** The author's contract documents and their sending state. Not tied to the invoices app. */
export default function ContractsPage() {
  const t = useTranslations("contracts.panel");
  const locale = useLocale();
  const contracts = useContracts();
  const toSign = useContractsToSign();
  const tRoles = useTranslations("contracts.fields.roles");
  const [status, announce] = useActionStatus();

  return (
    <>
      <Navbar />
      <section className="bg-light book:bg-sepia dark:bg-dark background-texture relative z-0 min-h-[calc(100dvh-4.125rem)] rounded-xs">
        <TextureOverlay texture="grid" className="mix-blend-overlay" />
        <div className="relative z-10 mx-auto max-w-5xl px-4 py-12">
          <PageHeader
            eyebrow={t("eyebrow")}
            title={t("title")}
            actions={
              <Link href="/write/contract" className={PRIMARY}>
                {t("new")}
                <PrimaryArrow />
              </Link>
            }
          />
          <ActionStatus status={status} className="mb-4" />
          {toSign.data && toSign.data.length > 0 && (
            <section aria-labelledby="to-sign" className="mb-8">
              <h2
                id="to-sign"
                className="mb-3 font-mono text-xs uppercase tracking-wider"
              >
                {t("toSign")}
              </h2>
              <ul className="flex flex-col gap-2">
                {toSign.data.map((c) => (
                  <li
                    key={c.token}
                    className="flex flex-wrap items-center justify-between gap-3 border border-foreground bg-background p-4"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">{c.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {t("toSignFrom", {
                          author:
                            c.author.displayName ?? `@${c.author.username}`,
                          role: tRoles(c.role),
                        })}
                      </p>
                    </div>
                    <Link href={`/c/${c.token}`} className={PRIMARY}>
                      {t("signNow")}
                      <PrimaryArrow />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {contracts.isPending && (
            <p className="text-sm text-muted-foreground">{t("loading")}</p>
          )}
          {contracts.isError && (
            <p role="alert" className="text-sm">
              {t("loadError")}
            </p>
          )}
          {contracts.data?.length === 0 && (
            <div className="flex flex-col items-start gap-3 border border-dashed border-foreground/40 p-8">
              <FileSignature aria-hidden className="size-6" />
              <p className="max-w-prose text-sm">{t("empty")}</p>
            </div>
          )}
          {contracts.data && contracts.data.length > 0 && (
            <ul className="flex flex-col gap-4">
              {contracts.data.map((c) => (
                <li key={c.documentId}>
                  <ContractRow
                    contract={c}
                    locale={locale}
                    announce={announce}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
