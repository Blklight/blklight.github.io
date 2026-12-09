"use client";

import { Navbar } from "@/components/navbar";
import { TextureOverlay } from "@/components/ui/texture-overlay";
import { useHasApp } from "@/features/apps/queries";
import { AppGate } from "@/features/invoices/components/ui";

/** The contract editor is the "contracts" app; signing never goes through here. */
export function ContractsGate({ children }: { children: React.ReactNode }) {
  const has = useHasApp("contracts");
  if (has) return <>{children}</>;
  return (
    <>
      <Navbar />
      <section className="bg-light book:bg-sepia dark:bg-dark background-texture relative z-0 min-h-[calc(100dvh-4.125rem)] rounded-xs">
        <TextureOverlay texture="grid" className="mix-blend-overlay" />
        <div className="relative z-10 mx-auto max-w-5xl">
          <AppGate slug="contracts" copy="contracts.app">
            {children}
          </AppGate>
        </div>
      </section>
    </>
  );
}
