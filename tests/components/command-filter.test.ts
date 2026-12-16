import { expect, it } from "vitest";
import { entryFilter } from "@/components/command-menu-parts";

it.each([
  ["apps", ["Português", "língua"], 0],
  ["cad", ["Caderno", "notas"], 1],
  ["paginas", ["Caderno", "páginas"], 1],
  ["novo artigo", ["Novo artigo"], 1],
  ["novo caderno", ["Novo artigo"], 0],
])("%s in %s: %d", (search, words, score) => {
  expect(entryFilter("", search, words)).toBe(score);
});
