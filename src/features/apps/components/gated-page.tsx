"use client";

import { Navbar } from "@/components/navbar";
import { TextureOverlay } from "@/components/ui/texture-overlay";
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
      <section className="bg-light book:bg-sepia dark:bg-dark background-texture relative z-0 min-h-[calc(100dvh-4.125rem)] rounded-xs">
        <TextureOverlay texture="grid" className="mix-blend-overlay" />
        <div className="relative z-10 mx-auto max-w-5xl">
          <AppGate slug={slug} copy={copy}>
            {children}
          </AppGate>
        </div>
      </section>
    </>
  );
}
