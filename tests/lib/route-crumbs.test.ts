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
    ["/invoices/calculator", [{ key: "invoices" }, { key: "calculator" }]],
    ["/invoices/nrz7m5mhc2lytqvtolmiynhq", [{ key: "invoices" }]],
    ["/edit/rkw3cg2bg4vk7uiiasdmlb68", [{ key: "edit" }]],
    [
      "/contracts/rkw3cg2bg4vk7uiiasdmlb68/edit",
      [{ key: "contracts" }, { key: "edit" }],
    ],
    ["/notebook/u9b4q5ipw9yoqk5f8jlte58f", [{ key: "notebook" }]],
    ["/notebook/graph", [{ key: "notebook" }, { key: "graph" }]],
    ["/contracts/new", [{ key: "contracts" }, { key: "new" }]],
    [`/f/${"ab12".repeat(16)}`, [{ key: "f" }]],
  ])("%s", (path, crumbs) => {
    expect(routeCrumbs(path)).toEqual(crumbs);
  });
});
