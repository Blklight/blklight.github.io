import { isAxiosError } from "axios";
import { apiClient, unwrap } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api.types";
import type {
  Contract,
  ContractFields,
  ContractToSign,
  PublicContract,
} from "./types";

/** blklight-api `features/contracts`; every owner write returns the updated contract. */

export type ContractErrorCode =
  | "NOT_FOUND"
  | "INVALID_TRANSITION"
  | "MISSING_CLIENT_PARTY"
  | "EXPIRED"
  | "STALE_COPY"
  | "TAX_ID_MISMATCH"
  | "NOT_A_PDF"
  | "FILE_TOO_LARGE"
  | "NOT_A_SIGNER"
  | "SIGNER_LOGIN_REQUIRED"
  | "SIGNER_NOT_FOUND"
  | "EMAIL_UNAVAILABLE"
  | "EMAIL_CODE_REQUIRED"
  | "EMAIL_CODE_EXPIRED"
  | "EMAIL_CODE_INVALID"
  | "EMAIL_CODE_TOO_SOON"
  | "EMAIL_CODE_NOT_USED"
  | "VALIDATION_ERROR";

const CODES = new Set<string>([
  "NOT_FOUND",
  "INVALID_TRANSITION",
  "MISSING_CLIENT_PARTY",
  "EXPIRED",
  "STALE_COPY",
  "TAX_ID_MISMATCH",
  "NOT_A_PDF",
  "FILE_TOO_LARGE",
  "NOT_A_SIGNER",
  "SIGNER_LOGIN_REQUIRED",
  "SIGNER_NOT_FOUND",
  "EMAIL_UNAVAILABLE",
  "EMAIL_CODE_REQUIRED",
  "EMAIL_CODE_EXPIRED",
  "EMAIL_CODE_INVALID",
  "EMAIL_CODE_TOO_SOON",
  "EMAIL_CODE_NOT_USED",
  "VALIDATION_ERROR",
]);

export class ContractApiError extends Error {
  constructor(public code: ContractErrorCode) {
    super(code);
  }
}

/** Known API codes become ContractApiError (translated in the UI); anything else is rethrown. */
async function call<T>(request: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  try {
    return unwrap(await request);
  } catch (e) {
    const code = isAxiosError(e)
      ? (e.response?.data as { error?: { code?: string } })?.error?.code
      : undefined;
    if (code && CODES.has(code))
      throw new ContractApiError(code as ContractErrorCode);
    throw e;
  }
}

const BASE = "/api/v1/contracts";
const one = (documentId: string, path = "") =>
  `${BASE}/${encodeURIComponent(documentId)}${path}`;
const pub = (token: string, path = "") =>
  `/api/v1/public/contracts/${encodeURIComponent(token)}${path}`;

export const listContracts = () =>
  call(apiClient.get<ApiResponse<Contract[]>>(BASE));

export const listContractsToSign = () =>
  call(apiClient.get<ApiResponse<ContractToSign[]>>(`${BASE}/to-sign`));

export const getContract = (documentId: string) =>
  call(apiClient.get<ApiResponse<Contract>>(one(documentId)));

export const saveContractFields = (
  documentId: string,
  fields: ContractFields,
) => call(apiClient.put<ApiResponse<Contract>>(one(documentId), fields));

export const sendContract = (documentId: string) =>
  call(apiClient.post<ApiResponse<Contract>>(one(documentId, "/send")));

export const setContractLink = (
  documentId: string,
  action: "revoke" | "regenerate",
) =>
  call(
    apiClient.post<ApiResponse<Contract>>(one(documentId, "/link"), {
      action,
    }),
  );

export const attachSignedPdf = (documentId: string, file: File) => {
  const form = new FormData();
  form.append("file", file);
  return call(
    apiClient.post<ApiResponse<Contract>>(one(documentId, "/external"), form, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  );
};

/** The PDF is private: fetched with the session, then handed to the browser as a blob. */
export async function downloadSignedPdf(documentId: string, fileId: string) {
  const res = await apiClient.get<Blob>(
    one(documentId, `/external/${encodeURIComponent(fileId)}`),
    { responseType: "blob" },
  );
  return res.data;
}

export const getPublicContract = (token: string) =>
  call(apiClient.get<ApiResponse<PublicContract>>(pub(token)));

export const signContract = (
  token: string,
  input: { name: string; taxId: string; hash: string; code?: string },
) =>
  call(
    apiClient.post<ApiResponse<PublicContract>>(pub(token, "/sign"), {
      ...input,
      accept: true,
    }),
  );

/** Emails a 6-digit code to the link's party; returns the masked address. */
export const requestSignCode = (token: string, hash: string) =>
  call(
    apiClient.post<ApiResponse<{ email: string; expiresAt: string }>>(
      pub(token, "/code"),
      { hash },
    ),
  );

export const declineContract = (
  token: string,
  input: { reason: string; hash: string },
) =>
  call(
    apiClient.post<ApiResponse<PublicContract>>(pub(token, "/decline"), input),
  );

/** Fire and forget: the API ignores the author's own visits (bearer sent when logged in). */
export const markContractSeen = (token: string) =>
  apiClient.post(pub(token, "/seen")).catch(() => undefined);
