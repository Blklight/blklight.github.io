import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Passport } from "@/components/assessment/passport";
import { gradeOf } from "@/features/assessment/grade";
import type { GradedTutorial } from "@/features/assessment/types";
import { renderWithIntl } from "../utils/render";

const ITEM: GradedTutorial = {
  documentId: "d",
  title: "React",
  publishedAt: "2026-11-05T15:00:00Z",
  abstract: "Do zero.",
  author: { name: "Bruno", username: "bruno" },
  href: "/bruno/react",
  percent: 88,
  submittedAt: "2026-12-22T15:00:00Z",
  attempts: 2,
  levels: ["beginner"],
  questions: { right: 3, total: 4 },
  own: {
    isPublic: false,
    byLevel: [{ level: "beginner", right: 3, total: 4 }],
    improve: [
      {
        topic: "Efeitos",
        questions: [{ question: "Quando limpa?", explanation: "Antes." }],
      },
    ],
    retryAt: "2026-12-29T15:00:00Z",
  },
};
const person = { name: "Ana", username: "ana", avatarUrl: null, joined: null };

describe("gradeOf", () => {
  it("changes letter exactly at each floor", () => {
    expect([100, 95, 94, 85, 84, 75, 65, 50, 30, 29, 0].map(gradeOf)).toEqual([
      "S",
      "S",
      "A",
      "A",
      "B",
      "B",
      "C",
      "D",
      "E",
      "F",
      "F",
    ]);
  });
});

describe("Passport", () => {
  it("opens an item by keyboard and lets its owner show it on the profile", async () => {
    const onPublicChange = vi.fn();
    renderWithIntl(
      <Passport
        person={person}
        items={[ITEM]}
        isSelf
        onPublicChange={onPublicChange}
      />,
    );
    expect(screen.getByRole("heading", { name: "React" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /^88%/ }));
    expect(await screen.findByText("3 de 4 questões")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    const block = screen.getByRole("button", { name: "Ver resultado React" });
    expect(block).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Efeitos")).not.toBeInTheDocument();

    block.focus();
    await userEvent.keyboard("{Enter}");
    expect(block).toHaveAttribute("aria-expanded", "true");
    expect(block).toHaveAccessibleName("Fechar React");
    expect(screen.getByText("Efeitos")).toBeInTheDocument();
    expect(screen.getByText("3/4")).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("switch", { name: "Mostrar no perfil" }),
    );
    expect(onPublicChange).toHaveBeenCalledWith("d", true);

    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
    expect(block).toHaveAttribute("aria-expanded", "false");
    expect(block).toHaveFocus();
  });

  it("shows a visitor the material, never what went wrong", async () => {
    renderWithIntl(
      <Passport
        person={person}
        items={[{ ...ITEM, own: null }]}
        isSelf={false}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /React/ }));
    expect(
      screen.getByRole("link", { name: "Abrir o tutorial" }),
    ).toHaveAttribute("href", "/bruno/react");
    expect(screen.queryByText("Pontos de melhoria")).not.toBeInTheDocument();
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });
});
