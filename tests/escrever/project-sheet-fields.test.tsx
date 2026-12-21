import { fireEvent, screen } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { describe, expect, it } from "vitest";
import { ProjectSheetFields } from "@/components/escrever/project/project-sheet-fields";
import type { DocumentFormValues } from "@/components/escrever/use-document-form";
import { projectSheet } from "@/features/project/project-read";
import { renderWithIntl as render } from "../utils/render";

let values: () => DocumentFormValues;

function Harness() {
  const form = useForm<DocumentFormValues>({
    defaultValues: { title: "x", projectSheet: { role: "Design" } },
  });
  values = form.getValues;
  return <ProjectSheetFields control={form.control} title="x" />;
}

describe("ProjectSheetFields", () => {
  it("keeps what is typed and saves only the finished fields", () => {
    render(<Harness />);
    expect(screen.getByLabelText("Papel")).toHaveValue("Design");

    fireEvent.change(screen.getByLabelText("Ferramentas"), {
      target: { value: "Figma, React, " },
    });
    expect(screen.getByLabelText("Ferramentas")).toHaveValue("Figma, React, ");
    fireEvent.click(screen.getByRole("button", { name: "Concluído" }));
    fireEvent.click(screen.getByRole("button", { name: "+ Pôr link" }));
    fireEvent.change(screen.getByLabelText("Nome do link"), {
      target: { value: "Site" },
    });

    const sheet = values().projectSheet;
    expect(sheet).toMatchObject({
      role: "Design",
      tools: ["Figma", "React"],
      status: "done",
    });
    // The link has no address yet: it stays in the editor, not in the save.
    expect(projectSheet(sheet)).toEqual({
      role: "Design",
      tools: ["Figma", "React"],
      status: "done",
    });
  });
});
