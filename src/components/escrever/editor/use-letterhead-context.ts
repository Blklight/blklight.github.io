import { useMemo } from "react";
import { useCurrentAuthorContext } from "@/components/escrever/use-current-author-context";
import type { LetterheadTextContext } from "@/features/documents/design/letterhead-text";
import type { SignatureContext } from "@/features/documents/design/signature";
import { useMyOrganizations } from "@/features/organizations/queries";
import { useAuthStore } from "@/store/useAuthStore";
import type { MyDocumentDetail } from "@/types/api.types";

/**
 * Letterhead markers ({{publicador}}, {{autor}}, {{org}}) and the automatic
 * signature, resolved on display. Author: profile displayName (same
 * query/cache as the navbar), else the username. Org: the selected
 * organization's name (same query/cache as the PublishPanel), else the one
 * the document came with.
 */
export function useLetterheadContext(
  initialValues: MyDocumentDetail | undefined,
  organizationId: string | null,
  typeLabel: string,
) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const currentAuthor = useCurrentAuthorContext();
  const { data: myOrganizations } = useMyOrganizations(isAuthenticated);
  const letterheadContext = useMemo<LetterheadTextContext>(() => {
    const organizationName = organizationId
      ? (myOrganizations?.find((o) => o.id === organizationId)?.name ??
        (initialValues?.organization?.id === organizationId
          ? initialValues.organization.name
          : null))
      : null;
    return {
      author: currentAuthor,
      organization: organizationName ? { name: organizationName } : null,
      typeLabel,
    };
  }, [
    typeLabel,
    organizationId,
    myOrganizations,
    initialValues?.organization,
    currentAuthor,
  ]);
  // Before publishing there is no authorship/publishedAt: the signature uses
  // "@username" and today's date.
  const signatureContext = useMemo<SignatureContext>(
    () => ({
      ...letterheadContext,
      authorship: initialValues?.authorship ?? null,
      publishedAt: initialValues?.publishedAt ?? null,
    }),
    [letterheadContext, initialValues?.authorship, initialValues?.publishedAt],
  );
  return { letterheadContext, signatureContext };
}
