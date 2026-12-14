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

function renderProfile(
  profile: ProfilePublic,
  seed: [readonly unknown[], unknown][] = [],
) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, enabled: false } },
  });
  for (const [key, data] of seed) client.setQueryData(key, data);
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
    renderProfile({ ...base, isSelf: true });
    expect(screen.getByText("documents list")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Livros" }));
    expect(nav.replace).toHaveBeenCalledWith("/ana?tab=books", {
      scroll: false,
    });
  });

  it("walks the tabs with the arrow keys, wrapping at the ends", () => {
    renderProfile({ ...base, isSelf: true });
    const docs = screen.getByRole("tab", { name: "Documentos" });
    fireEvent.keyDown(docs, { key: "ArrowLeft" });
    expect(nav.replace).toHaveBeenCalledWith("/ana?tab=experience", {
      scroll: false,
    });
    fireEvent.keyDown(docs, { key: "ArrowRight" });
    expect(nav.replace).toHaveBeenLastCalledWith("/ana?tab=books", {
      scroll: false,
    });
  });

  it("shows visitors only the tabs known to hold something", () => {
    renderProfile(base, [[["book-shelf", "ana"], { books: [{}] }]]);
    expect(screen.getByRole("tab", { name: /Livros/ })).toBeInTheDocument();
    for (const name of [/Trilhas/, /Experiência/])
      expect(screen.queryByRole("tab", { name })).not.toBeInTheDocument();
  });

  it("shows the owner every tab, empty or not", () => {
    renderProfile({ ...base, isSelf: true });
    expect(screen.getAllByRole("tab")).toHaveLength(4);
  });

  it("reads the tab from the URL", () => {
    nav.search = "tab=trails";
    renderProfile({ ...base, isSelf: true });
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

  it("sends the owner of a private profile to the profile editor", () => {
    renderProfile({ ...base, isPrivate: true, isSelf: true });
    expect(screen.getByRole("tab", { name: "Documentos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Editar perfil/ })).toHaveAttribute(
      "href",
      "/profile/edit",
    );
  });

  it("offers visitors no way to edit", () => {
    renderProfile(base);
    expect(screen.queryByRole("link", { name: /Editar perfil/ })).toBeNull();
  });
});
