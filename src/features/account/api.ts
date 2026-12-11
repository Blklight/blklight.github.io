import { apiClient, unwrap } from "@/lib/api-client";
import type {
  ApiResponse,
  ChangePasswordRequest,
  FollowRequest,
  LoginMethods,
  OAuthProvider,
} from "@/types/api.types";

export const getLoginMethods = (): Promise<LoginMethods> =>
  apiClient.get<ApiResponse<LoginMethods>>("/api/v1/auth/account").then(unwrap);

/** Other sessions are revoked by the API; this browser stays signed in. */
export const changePassword = (body: ChangePasswordRequest) =>
  apiClient.post<ApiResponse<null>>("/api/v1/auth/change-password", body);

/** Binds a link intent to this browser, then the caller navigates to `url`. */
export const startProviderLink = (provider: OAuthProvider) =>
  apiClient
    .post<ApiResponse<{ url: string }>>(`/api/v1/auth/${provider}/link`)
    .then(unwrap);

export const unlinkProvider = (provider: OAuthProvider) =>
  apiClient.delete<ApiResponse<null>>(
    `/api/v1/auth/account/unlink/${provider}`,
  );

export const getFollowRequests = (): Promise<FollowRequest[]> =>
  apiClient
    .get<ApiResponse<FollowRequest[]>>("/api/v1/follows/requests")
    .then(unwrap);

export const acceptFollowRequest = (id: string) =>
  apiClient.post<ApiResponse<null>>(`/api/v1/follows/requests/${id}/accept`);

export const rejectFollowRequest = (id: string) =>
  apiClient.delete<ApiResponse<null>>(`/api/v1/follows/requests/${id}/reject`);

/** Soft-deletes the account and ends every session (DELETE /profiles/me). */
export const deleteAccount = () =>
  apiClient.delete<ApiResponse<null>>("/api/v1/profiles/me");
