import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "./api";
import type { InvoiceFilter, OwnerKey } from "./types";

export const invoiceKeys = {
  all: ["invoices"] as const,
  list: (owner: OwnerKey, filter: InvoiceFilter) =>
    [...invoiceKeys.all, "list", owner, filter] as const,
  stats: (owner: OwnerKey) => [...invoiceKeys.all, "stats", owner] as const,
  detail: (id: string) => [...invoiceKeys.all, "detail", id] as const,
  brand: (owner: OwnerKey) => [...invoiceKeys.all, "brand", owner] as const,
  clients: (owner: OwnerKey) => [...invoiceKeys.all, "clients", owner] as const,
  public: (token: string) => [...invoiceKeys.all, "public", token] as const,
};

export const useInvoices = (owner: OwnerKey, filter: InvoiceFilter) =>
  useQuery({
    queryKey: invoiceKeys.list(owner, filter),
    queryFn: () => api.listInvoices(owner, filter),
  });

export const useInvoiceStats = (owner: OwnerKey) =>
  useQuery({
    queryKey: invoiceKeys.stats(owner),
    queryFn: () => api.getInvoiceStats(owner),
  });

export const useInvoice = (id: string) =>
  useQuery({
    queryKey: invoiceKeys.detail(id),
    queryFn: () => api.getInvoice(id),
  });

export const useBrand = (owner: OwnerKey, enabled = true) =>
  useQuery({
    queryKey: invoiceKeys.brand(owner),
    queryFn: () => api.getBrand(owner),
    enabled,
  });

export const useClients = (owner: OwnerKey, enabled = true) =>
  useQuery({
    queryKey: invoiceKeys.clients(owner),
    queryFn: () => api.listClients(owner),
    enabled,
  });

/** ECB rates change once a day: one fetch per hour is plenty. */
export const useRates = (base: string, enabled: boolean) =>
  useQuery({
    queryKey: [...invoiceKeys.all, "rates", base] as const,
    queryFn: () => api.getRates(base),
    enabled,
    staleTime: 60 * 60 * 1000,
  });

export const usePublicInvoice = (token: string) =>
  useQuery({
    queryKey: invoiceKeys.public(token),
    queryFn: () => api.getPublicInvoice(token),
    retry: false,
  });

/** Every write invalidates the whole feature: lists, stats and details all derive from the same rows. */
export function useInvoiceMutation<A, R>(fn: (args: A) => Promise<R>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: invoiceKeys.all }),
  });
}
