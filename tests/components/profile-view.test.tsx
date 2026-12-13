import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProfileView } from "@/components/profile/profile-view";
import type { ProfilePublic } from "@/types/api.types";
import { renderWithIntl } from "../utils/render";

const nav = vi.hoisted(() => ({ replace: vi.fn(), search: "" }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: nav.replace, push: vi.fn() }),
  usePathname: () => "/ana",
  useSearchParams: () => new URLSearchParams(nav.search),
}));
vi.mock("@/components/badge", () => ({ Badge: () => null }));
vi.mock("@/features/books/book-shelf-view", () => ({
  BookShelfView: () => <p>book shelf</p>,
}));
vi.mock("@/features/dossier/trail-shelf-view", () => ({
  TrailShelfView: () => <p>trail shelf</p>,
}));
vi.mock("@/components/profile/profile-documents", () => ({
  ProfileDocuments: () => <p>documents list</p>,
}));

const base: ProfilePublic = {
  username: "ana",
  displayName: "Ana",
  bio: "Oi",
  bioPrivate: null,
  avatarUrl: null,
  coverUrl: null,
  coverSettings: null,
  experiences: [],
  socialLinks: null,
  isPrivate: false,
  isFollowing: null,
  followStatus: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  isSelf: false,
  followersCount: 3,
  followingCount: 1,
};

function renderProfile(profile: ProfilePublic) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, enabled: false } },
  });
  return renderWithIntl(
    <QueryClientProvider client={client}>
      <ProfileView username="ana" initialProfile={profile} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  nav.replace.mockClear();
  nav.search = "";
});

describe("ProfileView", () => {
  it("opens on documents and puts the chosen tab in the URL", () => {
    renderProfile(base);
    expect(screen.getByText("documents list")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Livros" }));
    expect(nav.replace).toHaveBeenCalledWith("/ana?tab=books", {
      scroll: false,
    });
  });

  it("reads the tab from the URL", () => {
    nav.search = "tab=trails";
    renderProfile(base);
    expect(screen.getByText("trail shelf")).toBeInTheDocument();
  });

  it("hides the tabs of a private profile from strangers", () => {
    renderProfile({
      ...base,
      isPrivate: true,
      bio: null,
      createdAt: "1970-01-01T00:00:00.000Z",
    });
    expect(screen.queryByRole("tab")).not.toBeInTheDocument();
    expect(screen.getByText("Perfil privado")).toBeInTheDocument();
  });

  it("lets the owner switch their private profile into edit mode", () => {
    renderProfile({ ...base, isPrivate: true, isSelf: true });
    expect(screen.getByRole("tab", { name: "Documentos" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Editar perfil/ }));
    expect(nav.replace).toHaveBeenCalledWith("/ana?edit=1", { scroll: false });
  });

  it("never offers edit mode to visitors, even with ?edit=1", () => {
    nav.search = "edit=1";
    renderProfile(base);
    expect(
      screen.queryByRole("button", { name: /Editar perfil|Concluir/ }),
    ).toBeNull();
    expect(screen.queryByRole("button", { name: "Editar capa" })).toBeNull();
  });
});
