import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProfileAbout } from "@/components/profile/profile-about";
import { ProfileExperience } from "@/components/profile/profile-experience";
import type { ProfilePublic } from "@/types/api.types";
import { renderWithIntl } from "../utils/render";

const base: ProfilePublic = {
  username: "ana",
  displayName: "Ana",
  bio: "Escrevo sobre tipos.",
  bioPrivate: null,
  avatarUrl: null,
  coverUrl: null,
  coverSettings: null,
  socialLinks: { github: "ana", website: "https://ana.dev/" },
  experiences: [
    { title: "Editora", company: "Velha", start: "2019-02", end: "2021-06" },
    { title: "Diretora", company: "Nova", start: "2022-01", end: null },
  ],
  isPrivate: false,
  isFollowing: null,
  followStatus: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  isSelf: false,
  followersCount: 0,
  followingCount: 0,
};

describe("ProfileAbout", () => {
  it("shows bio and links with handles", () => {
    renderWithIntl(<ProfileAbout profile={base} joined={null} />);
    expect(screen.getByText("Escrevo sobre tipos.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /GitHub.*@ana/ })).toHaveAttribute(
      "href",
      "https://github.com/ana",
    );
    expect(screen.getByText("ana.dev")).toBeInTheDocument();
  });

  it("invites the owner to fill empty sections and hides them from others", () => {
    const empty = { ...base, bio: null, socialLinks: null };
    const { unmount } = renderWithIntl(
      <ProfileAbout profile={{ ...empty, isSelf: true }} joined={null} />,
    );
    expect(
      screen.getByRole("link", { name: "Adicione suas redes" }),
    ).toHaveAttribute("href", "/profile/edit?tab=links");
    unmount();
    renderWithIntl(<ProfileAbout profile={empty} joined={null} />);
    expect(screen.queryByText("Links")).toBeNull();
  });
});

describe("ProfileExperience", () => {
  it("lists jobs newest first, marks the current one and dates the rest", () => {
    renderWithIntl(
      <ProfileExperience experiences={base.experiences} isSelf={false} />,
    );
    const titles = screen
      .getAllByRole("heading", { level: 3 })
      .map((node) => node.textContent);
    expect(titles).toEqual(["Diretora", "Editora"]);
    expect(screen.getAllByText("atual")).toHaveLength(2);
    expect(screen.getByText("2 anos e 5 meses")).toBeInTheDocument();
  });

  it("points the owner to the editor when empty", () => {
    renderWithIntl(<ProfileExperience experiences={[]} isSelf />);
    expect(
      screen.getByRole("link", { name: "Adicione sua experiência" }),
    ).toHaveAttribute("href", "/profile/edit?tab=experience");
  });
});
