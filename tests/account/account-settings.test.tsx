import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DeleteAccount } from "@/features/account/components/delete-account";
import { PrivacyPanel } from "@/features/account/components/privacy-panel";
import { ProfileEditPage } from "@/features/profile/components/profile-edit-page";
import { useAuthStore } from "@/store/useAuthStore";
import type { ProfileMe, User } from "@/types/api.types";
import { renderWithIntl } from "../utils/render";

const api = vi.hoisted(() => ({
  updateMyProfile: vi.fn(),
  deleteAccount: vi.fn(),
  acceptFollowRequest: vi.fn(),
  rejectFollowRequest: vi.fn(),
  getFollowRequests: vi.fn(),
  getPassport: vi.fn(),
  setResultPublic: vi.fn(),
}));

const nav = vi.hoisted(() => ({ search: "" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/profile/edit",
  useSearchParams: () => new URLSearchParams(nav.search),
}));
vi.mock("@/components/onboarding/badge-stage", () => ({
  BadgeStage: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/badge", () => ({
  Badge: ({ data }: { data: { name: string } }) => <p>badge:{data.name}</p>,
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/features/profile/api", () => ({
  updateMyProfile: api.updateMyProfile,
  getCurrentProfile: () => Promise.resolve(profile),
}));
vi.mock("@/features/assessment/api", () => ({
  getPassport: api.getPassport,
  setResultPublic: api.setResultPublic,
}));
vi.mock("@/features/account/api", () => ({
  deleteAccount: api.deleteAccount,
  acceptFollowRequest: api.acceptFollowRequest,
  rejectFollowRequest: api.rejectFollowRequest,
  getFollowRequests: api.getFollowRequests,
  getLoginMethods: vi.fn(),
}));

const profile: ProfileMe = {
  username: "ana",
  displayName: "Ana",
  bio: null,
  bioPrivate: null,
  avatarUrl: null,
  coverUrl: null,
  coverSettings: null,
  experiences: [],
  socialLinks: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  isPrivate: true,
  isFollowing: null,
  followStatus: null,
  email: "ana@example.test",
  emailVerified: true,
  role: "user",
};

function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderWithIntl(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({
    user: {
      id: "u1",
      username: "ana",
      email: "ana@example.test",
      role: "user",
    } as User,
    isAuthenticated: true,
  });
});

describe("account settings", () => {
  it("saves the profile with empty fields as null and keeps an unchanged username out", async () => {
    nav.search = "tab=about";
    api.updateMyProfile.mockResolvedValue({ ...profile, bio: "Oi" });
    renderWithQuery(<ProfileEditPage />);

    const bio = await screen.findByLabelText(/^Bio$/);
    fireEvent.change(bio, { target: { value: "Oi" } });
    fireEvent.click(screen.getByRole("button", { name: /Salvar/ }));

    await waitFor(() => expect(api.updateMyProfile).toHaveBeenCalledTimes(1));
    const body = api.updateMyProfile.mock.calls[0][0];
    expect(body).toMatchObject({
      displayName: "Ana",
      bio: "Oi",
      bioPrivate: null,
    });
    expect(body).not.toHaveProperty("username");
  });

  it("adds an extra network from the table and saves it with the main links", async () => {
    nav.search = "tab=links";
    api.updateMyProfile.mockResolvedValue(profile);
    renderWithQuery(<ProfileEditPage />);

    fireEvent.click(await screen.findByRole("button", { name: /YouTube/ }));
    fireEvent.change(screen.getByRole("textbox", { name: "YouTube" }), {
      target: { value: "ana" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "GitHub" }), {
      target: { value: "ana-dev" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Salvar/ }));

    await waitFor(() => expect(api.updateMyProfile).toHaveBeenCalledTimes(1));
    expect(api.updateMyProfile.mock.calls[0][0].socialLinks).toEqual({
      youtube: "ana",
      github: "ana-dev",
    });
  });

  it("asks for a full URL on networks without a profile address", async () => {
    nav.search = "tab=links";
    renderWithQuery(<ProfileEditPage />);

    fireEvent.click(await screen.findByRole("button", { name: /Mastodon/ }));
    fireEvent.change(screen.getByRole("textbox", { name: "Mastodon" }), {
      target: { value: "ana" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Salvar/ }));

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(api.updateMyProfile).not.toHaveBeenCalled();
  });

  it("shows a graded tutorial on the profile from its own tab", async () => {
    nav.search = "tab=passport";
    api.getPassport.mockResolvedValue([
      {
        documentId: "d",
        title: "React",
        percent: 88,
        submittedAt: "2026-12-22T15:00:00Z",
        own: { isPublic: false },
      },
    ]);
    api.setResultPublic.mockResolvedValue({});
    renderWithQuery(<ProfileEditPage />);

    const toggle = await screen.findByRole("switch", {
      name: "Mostrar no perfil: React",
    });
    fireEvent.click(toggle);
    await waitFor(() =>
      expect(api.setResultPublic).toHaveBeenCalledWith("d", true),
    );
    await waitFor(() => expect(toggle).toBeChecked());
  });

  it("only deletes the account after the username is typed back", async () => {
    api.deleteAccount.mockResolvedValue({});
    renderWithQuery(<DeleteAccount />);

    fireEvent.click(
      screen.getByRole("button", { name: "Excluir minha conta" }),
    );
    const confirm = await screen.findByRole("button", {
      name: "Excluir conta",
    });
    expect(confirm).toBeDisabled();

    fireEvent.change(screen.getByLabelText("Digite ana para confirmar"), {
      target: { value: "ana" },
    });
    expect(confirm).toBeEnabled();
    fireEvent.click(confirm);
    await waitFor(() => expect(api.deleteAccount).toHaveBeenCalledTimes(1));
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });

  it("accepts a follow request and drops it from the list", async () => {
    api.getFollowRequests.mockResolvedValue([
      {
        id: "f1",
        follower: {
          id: "p2",
          username: "bia",
          displayName: "Bia",
          avatarUrl: null,
        },
        createdAt: "2026-01-01T00:00:00.000Z",
      },
    ]);
    api.acceptFollowRequest.mockResolvedValue({});
    renderWithQuery(<PrivacyPanel />);

    fireEvent.click(
      await screen.findByRole("button", { name: "Aceitar pedido de Bia" }),
    );
    await waitFor(() =>
      expect(api.acceptFollowRequest).toHaveBeenCalledWith("f1"),
    );
    expect(
      await screen.findByText("Nenhum pedido pendente."),
    ).toBeInTheDocument();
  });
});
