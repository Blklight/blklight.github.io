"use client";

import { Navbar } from "@/components/navbar";
import { useHasApp } from "@/features/apps/queries";
import { type AppCopy, AppGate } from "@/features/invoices/components/ui";

/** A full-screen app page: without the app, the platform shell with the way to activate it. */
export function GatedPage({
  slug,
  copy,
  children,
}: {
  slug: string;
  copy: AppCopy;
  children: React.ReactNode;
}) {
  const has = useHasApp(slug);
  if (has) return <>{children}</>;
  return (
    <>
      <Navbar />
      <section className="relative z-0 min-h-[calc(100dvh-4.125rem)]">
        <div className="relative z-10 mx-auto max-w-5xl">
          <AppGate slug={slug} copy={copy}>
            {children}
          </AppGate>
        </div>
      </section>
    </>
  );
}
