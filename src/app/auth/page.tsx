import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AuthView } from "@/components/auth-view";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return { title: t("authTitle") };
}

export default function AuthPage() {
  return <AuthView />;
}
