import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import { TableOfContents } from "@/components/reader/table-of-contents";
import ptBr from "@/i18n/messages/pt-br.json";

const renderToc = (
  headings: Parameters<typeof TableOfContents>[0]["headings"],
) =>
  render(
    <NextIntlClientProvider locale="pt-br" messages={ptBr}>
      <TableOfContents headings={headings} variant="inline" />
    </NextIntlClientProvider>,
  );

describe("TableOfContents", () => {
  it("links each heading to its anchor", () => {
    renderToc([
      { id: "um", level: 2, text: "Um" },
      { id: "dois", level: 3, text: "Dois" },
    ]);

    const nav = screen.getByRole("navigation", { name: "Sumário" });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Um" })).toHaveAttribute(
      "href",
      "#um",
    );
    expect(screen.getByRole("link", { name: "Dois" })).toHaveAttribute(
      "href",
      "#dois",
    );
  });

  it("stays out of the way with a single heading", () => {
    renderToc([{ id: "um", level: 2, text: "Um" }]);

    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
  });

  it("says which lines are exercises", () => {
    renderToc([
      { id: "exercises-a", level: 1, text: "useState", kind: "exercises" },
      { id: "exercises-rest", level: 1, text: "", kind: "exercises" },
    ]);

    expect(
      screen.getByRole("link", { name: "Exercícios: useState" }),
    ).toHaveAttribute("href", "#exercises-a");
    expect(screen.getByRole("link", { name: "Exercícios" })).toHaveAttribute(
      "href",
      "#exercises-rest",
    );
  });
});
