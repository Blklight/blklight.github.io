import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CategoryPicker } from "@/features/publish/category-picker";
import type { Category } from "@/types/api.types";
import { renderWithIntl } from "../../utils/render";

const cat = (
  slug: string,
  name: string,
  documentCount = 0,
  children: Category[] = [],
): Category => ({
  id: slug,
  slug,
  name,
  description: null,
  parentId: null,
  createdAt: "",
  documentCount,
  children,
});

const AREAS = [
  cat("technology", "Technology", 4, [
    cat("web-development", "Web Development", 1),
    cat("mobile", "Mobile"),
  ]),
  cat("art-design", "Art & Design", 0, [cat("photography", "Photography", 5)]),
];

vi.mock("@/features/documents/queries", () => ({
  useCategoryAreas: () => ({ data: AREAS, isPending: false }),
}));

describe("category picker", () => {
  it("shows the most used first and every area by its translated name", () => {
    renderWithIntl(<CategoryPicker value={null} onChange={() => {}} />);
    expect(screen.getByText("Mais usadas")).toBeInTheDocument();
    expect(screen.getByText("Arte e design")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Fotografia" })).toHaveLength(
      2,
    );
  });

  it("finds a category by its name without accents", () => {
    const onChange = vi.fn();
    renderWithIntl(<CategoryPicker value={null} onChange={onChange} />);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "desenvolvimento" },
    });
    expect(screen.queryByText("Mais usadas")).toBeNull();
    expect(screen.queryByRole("button", { name: "Mobile" })).toBeNull();
    fireEvent.click(
      screen.getByRole("button", { name: "Desenvolvimento web" }),
    );
    expect(onChange).toHaveBeenCalledWith("web-development");
  });

  it("names the current choice", () => {
    renderWithIntl(<CategoryPicker value="mobile" onChange={() => {}} />);
    expect(
      screen.getByText("Mobile", { selector: "strong" }),
    ).toBeInTheDocument();
  });
});
