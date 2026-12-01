import { isAxiosError } from "axios";
import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api.types";
import type { Rates } from "./rates";
import type {
  BrandProfile,
  Client,
  ClientInput,
  Invoice,
  InvoiceDraftInput,
  InvoiceFilter,
  InvoiceKind,
  InvoiceStats,
  InvoiceStatus,
  OwnerKey,
  PaymentInput,
  PublicInvoice,
} from "./types";

/** blklight-api `features/invoices`; every write returns the updated invoice. */

export const EMPTY_BRAND: BrandProfile = {
  logoUrl: null,
  businessName: "",
  taxId: "",
  email: "",
  phone: "",
  address: "",
  paymentInstructions: "",
  pixKey: "",
  pixCity: "",
  defaultTerms: "",
  footerNote: "",
  defaultHourlyRateCents: 5000,
  currency: "BRL",
  paperTexture: "none",
  showComplexity: false,
  showContingency: false,
};

/** Domain error codes the API returns in `error.code` (see invoices.service.ts). */
export type InvoiceErrorCode =
  | "NOT_FOUND"
  | "NOT_EDITABLE"
  | "INVALID_TRANSITION"
  | "MISSING_CLIENT"
  | "MISSING_ITEMS"
  | "EXPIRED"
  | "NAME_REQUIRED"
  | "CONTRACT_NOT_ACCEPTED"
  | "INVALID_AMOUNT"
  // Client-side only: the draft fails the form schema before reaching the API.
  | "INVALID_DRAFT";

const CODES = new Set<string>([
  "NOT_FOUND",
  "NOT_EDITABLE",
  "INVALID_TRANSITION",
  "MISSING_CLIENT",
  "MISSING_ITEMS",
  "EXPIRED",
  "NAME_REQUIRED",
  "CONTRACT_NOT_ACCEPTED",
  "INVALID_AMOUNT",
]);

export class InvoiceApiError extends Error {
  constructor(public code: InvoiceErrorCode) {
    super(code);
  }
}

/** Known API codes become InvoiceApiError (translated in the UI); anything else is rethrown. */
async function call<T>(request: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  try {
    return unwrap(await request);
  } catch (e) {
    const code = isAxiosError(e)
      ? (e.response?.data as { error?: { code?: string } })?.error?.code
      : undefined;
    if (code && CODES.has(code))
      throw new InvoiceApiError(code as InvoiceErrorCode);
    throw e;
  }
}

/** Deletes answer `data: null`, which `unwrap` treats as an error. */
async function callVoid(request: Promise<unknown>): Promise<void> {
  try {
    await request;
  } catch (e) {
    const code = isAxiosError(e)
      ? (e.response?.data as { error?: { code?: string } })?.error?.code
      : undefined;
    if (code && CODES.has(code))
      throw new InvoiceApiError(code as InvoiceErrorCode);
    throw e;
  }
}

const BASE = "/api/v1/invoices";
const params = (owner: OwnerKey) => ({ params: { owner } });

// Brand

export const getBrand = (owner: OwnerKey) =>
  call(
    apiClient.get<ApiResponse<BrandProfile>>(`${BASE}/brand`, params(owner)),
  );

export const saveBrand = (owner: OwnerKey, brand: BrandProfile) =>
  call(
    apiClient.put<ApiResponse<BrandProfile>>(
      `${BASE}/brand`,
      brand,
      params(owner),
    ),
  );

// Clients

export const listClients = (owner: OwnerKey) =>
  call(apiClient.get<ApiResponse<Client[]>>(`${BASE}/clients`, params(owner)));

export const createClient = (owner: OwnerKey, input: ClientInput) =>
  call(
    apiClient.post<ApiResponse<Client>>(
      `${BASE}/clients`,
      input,
      params(owner),
    ),
  );

export const updateClient = (owner: OwnerKey, id: string, input: ClientInput) =>
  call(
    apiClient.patch<ApiResponse<Client>>(
      `${BASE}/clients/${encodeURIComponent(id)}`,
      input,
      params(owner),
    ),
  );

export const deleteClient = (owner: OwnerKey, id: string) =>
  callVoid(
    apiClient.delete(
      `${BASE}/clients/${encodeURIComponent(id)}`,
      params(owner),
    ),
  );

// Invoices

export const listInvoices = (owner: OwnerKey, filter: InvoiceFilter = "all") =>
  call(
    apiClient.get<ApiResponse<Invoice[]>>(BASE, { params: { owner, filter } }),
  );

export const getInvoiceStats = (owner: OwnerKey) =>
  call(
    apiClient.get<ApiResponse<InvoiceStats>>(`${BASE}/stats`, params(owner)),
  );

const one = (id: string, path = "") =>
  `${BASE}/${encodeURIComponent(id)}${path}`;

export const getInvoice = (id: string) =>
  call(apiClient.get<ApiResponse<Invoice>>(one(id)));

export const createInvoice = (input: {
  owner: OwnerKey;
  kind: InvoiceKind;
  projectName: string;
}) => call(apiClient.post<ApiResponse<Invoice>>(BASE, input));

export const updateInvoice = (id: string, input: InvoiceDraftInput) =>
  call(apiClient.put<ApiResponse<Invoice>>(one(id), input));

export const deleteInvoice = (id: string) =>
  callVoid(apiClient.delete(one(id)));

export const sendInvoice = (id: string) =>
  call(apiClient.post<ApiResponse<Invoice>>(one(id, "/send")));

export const duplicateInvoice = (id: string) =>
  call(apiClient.post<ApiResponse<Invoice>>(one(id, "/duplicate")));

export const convertQuote = (id: string) =>
  call(apiClient.post<ApiResponse<Invoice>>(one(id, "/convert")));

export const setInvoiceStatus = (
  id: string,
  status: Extract<InvoiceStatus, "paid" | "void">,
) => call(apiClient.post<ApiResponse<Invoice>>(one(id, "/status"), { status }));

export const recordPayment = (id: string, input: PaymentInput) =>
  call(apiClient.post<ApiResponse<Invoice>>(one(id, "/payments"), input));

export const deletePayment = (id: string, paymentId: string) =>
  call(
    apiClient.delete<ApiResponse<Invoice>>(
      one(id, `/payments/${encodeURIComponent(paymentId)}`),
    ),
  );

export const setPublicLink = (id: string, action: "revoke" | "regenerate") =>
  call(apiClient.post<ApiResponse<Invoice>>(one(id, "/link"), { action }));

// Rates: null when the source is down (currencies then stay apart).

export const getRates = (base: string) =>
  apiClient
    .get<ApiResponse<Rates | null>>(`${BASE}/rates`, { params: { base } })
    .then((r) => r.data.data ?? null);

// Public (token only; a signed-in owner's visit is not counted as "viewed")

const pub = (token: string, path = "") =>
  `/api/v1/public/invoices/${encodeURIComponent(token)}${path}`;

export const getPublicInvoice = (token: string) =>
  call(apiClient.get<ApiResponse<PublicInvoice>>(pub(token)));

export type QuoteDecision =
  | { decision: "approve"; name: string; acceptContract: boolean }
  | { decision: "reject"; reason: string };

export const decideQuote = (token: string, input: QuoteDecision) =>
  call(
    apiClient.post<ApiResponse<PublicInvoice>>(pub(token, "/decision"), input),
  );
