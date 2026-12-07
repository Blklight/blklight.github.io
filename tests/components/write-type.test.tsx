import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import WriteTypePage from "@/app/write/[type]/page";
import { kindBySlug, kindByType } from "@/features/documents/document-kinds";

let type = "tutorial";
const replace = vi.fn();
const editor = vi.fn((_props: { kind: unknown }) => null);

vi.mock("next/navigation", () => ({
  useParams: () => ({ type }),
  useRouter: () => ({ replace }),
}));
vi.mock("@/components/require-auth", () => ({
  RequireAuth: ({ children }: { children: React.ReactNode }) => children,
}));
vi.mock("@/components/escrever/document-editor", () => ({
  DocumentEditor: (props: { kind: unknown }) => editor(props),
}));

describe("/write/[type]", () => {
  beforeEach(() => {
    replace.mockClear();
    editor.mockClear();
  });

  it("opens the editor for the type in the URL", () => {
    type = "tutorial";
    render(<WriteTypePage />);
    expect(editor.mock.calls[0][0].kind).toBe(kindBySlug("tutorial"));
  });

  it("sends an old /write/<id> link to /edit/<id>", () => {
    type = "abc123";
    render(<WriteTypePage />);
    expect(replace).toHaveBeenCalledWith("/edit/abc123");
    expect(editor).not.toHaveBeenCalled();
  });

  it("maps every type to a writing page", () => {
    expect(kindByType("project").slug).toBe("project");
    expect(kindByType("unknown").type).toBe("article");
  });
});
