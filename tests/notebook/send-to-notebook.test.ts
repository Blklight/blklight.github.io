import { describe, expect, it } from "vitest";
import { flatten } from "@/components/notebook/send-to-notebook";
import type { NotebookPage } from "@/features/notebook/types";

const page = (
  id: string,
  parentId: string | null,
  position: number,
): NotebookPage => ({
  id,
  title: id,
  parentId,
  position,
  updatedAt: "",
});

describe("send to notebook page list", () => {
  it("lists pages in tree order with their depth (the API sends them by position)", () => {
    const pages = [
      page("a", null, 0),
      page("a1", "a", 0),
      page("a1x", "a1", 0),
      page("b", null, 1),
    ]
      .reverse()
      .sort((x, y) => x.position - y.position);
    expect(
      flatten(pages).map(({ page: p, depth }) => `${depth}:${p.id}`),
    ).toEqual(["0:a", "1:a1", "2:a1x", "0:b"]);
  });
});
