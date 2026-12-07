import { describe, expect, it } from "vitest";
import { routeCrumbs } from "@/lib/route-crumbs";

describe("routeCrumbs", () => {
  it.each([
    ["/", [{ key: "home" }]],
    ["/feed", [{ key: "feed" }]],
    ["/julian", [{ text: "@julian" }]],
    [
      "/julian/books/meu-livro",
      [{ text: "@julian" }, { key: "books" }, { text: "meu livro" }],
    ],
    ["/write/article", [{ key: "write" }, { key: "article" }]],
    [
      "/edit/book/9f3c2a1e-4b5d-4c6e-8f70-1a2b3c4d5e6f/preview",
      [{ key: "edit" }, { key: "book" }, { key: "preview" }],
    ],
    ["/invoices/clients", [{ key: "invoices" }, { key: "clients" }]],
    ["/f/" + "ab12".repeat(16), [{ key: "f" }]],
  ])("%s", (path, crumbs) => {
    expect(routeCrumbs(path)).toEqual(crumbs);
  });
});
