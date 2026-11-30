"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { useMyDocuments } from "@/features/documents/queries";
import { useMyOrganizations } from "@/features/organizations/queries";
import type { OrganizationRole } from "@/types/api.types";
import type { OwnerKey } from "./types";

interface OwnerState {
  owner: OwnerKey;
  setOwner: (owner: OwnerKey) => void;
}

/** Which owner the invoice screens work on: personal or one organization. Kept per browser. */
export const useInvoiceOwnerStore = create<OwnerState>()(
  persist(
    (set) => ({
      owner: "me",
      setOwner: (owner) => set({ owner }),
    }),
    { name: "invoices-owner", storage: createJSONStorage(() => localStorage) },
  ),
);

export interface OwnerOption {
  key: OwnerKey;
  /** null for "me": the caller supplies the translated "Pessoal". */
  name: string | null;
  role: OrganizationRole;
}

/** "Me" plus every organization the user belongs to, with their role there. */
export function useOwnerOptions() {
  const orgs = useMyOrganizations(true);
  const options: OwnerOption[] = [
    { key: "me", name: null, role: "owner" },
    ...(orgs.data ?? []).map((o) => ({
      key: `org:${o.id}` as OwnerKey,
      name: o.name,
      role: o.myRole,
    })),
  ];
  return { options, isPending: orgs.isPending };
}

/**
 * Members draft; owners and admins also send, settle, void and edit the
 * brand. Mirrors the API rule (FATURAS.md); the API is the real gate.
 */
export function useCanManage(owner: OwnerKey) {
  const { options } = useOwnerOptions();
  const role = options.find((o) => o.key === owner)?.role ?? "member";
  return role === "owner" || role === "admin";
}

/**
 * Contract-type documents of the same owner (personal ones for "me", the
 * organization's for "org:<id>"), to link from a quote or invoice.
 * shortcut: first 100 of the user's documents, filtered here; move the filter to the API when it lists by type.
 */
export function useOwnerContracts(owner: OwnerKey) {
  const docs = useMyDocuments({ limit: 100 });
  const orgId = owner === "me" ? null : owner.slice(4);
  return (docs.data ?? [])
    .filter(
      (d) =>
        d.typeName === "contract" && (d.organization?.id ?? null) === orgId,
    )
    .map((d) => ({ id: d.id, title: d.title }));
}
