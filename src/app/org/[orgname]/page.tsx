import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AppFooter } from "@/components/app-footer";
import { Navbar } from "@/components/navbar";
import { OrganizationView } from "@/components/organization/organization-view";
import { getPublicOrganization } from "@/features/organizations/public-api.server";

// params e dados são aguardados fora de <Suspense>; sem isto o build falha na validação do shell.
// O shell do layout já foi enviado, então notFound() responde 200 com noindex, não 404.
export const instant = false;

interface OrganizationPageProps {
  params: Promise<{ orgname: string }>;
}

/**
 * Server Component shell for /org/:orgname.
 *
 * The organization is fetched here with a server-safe helper (no apiClient —
 * the session lives in localStorage) so generateMetadata can use the display
 * name and the first copy can be handed to OrganizationView without a second
 * round-trip. A 404 (missing or private-and-not-visible) becomes notFound().
 */
export async function generateMetadata({
  params,
}: OrganizationPageProps): Promise<Metadata> {
  const { orgname } = await params;
  const organization = await getPublicOrganization(orgname);
  const t = await getTranslations("meta");

  if (!organization) {
    return { title: t("organizationNotFound") };
  }

  const description = organization.description ?? t("organizationDescription");
  return {
    title: organization.name,
    description,
    openGraph: {
      title: organization.name,
      description,
    },
  };
}

export default async function OrganizationPage({
  params,
}: OrganizationPageProps) {
  const { orgname } = await params;
  const organization = await getPublicOrganization(orgname);

  if (!organization) {
    notFound();
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-3xl px-4 py-12 md:px-6">
        <OrganizationView
          orgname={orgname}
          initialOrganization={organization}
        />
      </main>
      <AppFooter />
    </>
  );
}
