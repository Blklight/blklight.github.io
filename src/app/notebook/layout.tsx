import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { RequireAuth } from "@/components/require-auth";
import { GatedPage } from "@/features/apps/components/gated-page";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("notebookTitle") };
}

export default function NotebookLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth>
      <GatedPage slug="notebook" copy="notebook.app">
        <div className="reader-desk min-h-dvh lg:min-h-[calc(100dvh-1.125rem)]">
          {children}
        </div>
      </GatedPage>
    </RequireAuth>
  );
}
