import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("feedTitle"), description: t("feedDescription") };
}

export default function FeedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The page reads ?type= with useSearchParams, which needs a Suspense boundary.
  return <Suspense>{children}</Suspense>;
}
