import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Calculator } from "@/app/invoices/calculator/calculator";
import { renderWithIntl } from "../utils/render";

vi.mock("@/features/invoices/queries", () => ({
  useBrand: () => ({
    data: { currency: "BRL", defaultHourlyRateCents: 10000 },
  }),
}));

const change = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("invoice calculator", () => {
  it("suggests a rate and copies the estimate without the private markup", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    renderWithIntl(<Calculator />);

    expect(screen.getByLabelText("Valor/hora")).toHaveValue(100);
    change("Quanto quer tirar por mês", "8000");
    change("Custos fixos do mês", "2000");
    change("Impostos (%)", "10");
    change("Horas cobráveis por semana", "25");
    fireEvent.click(screen.getByRole("button", { name: "Usar este valor" }));
    expect(screen.getByLabelText("Valor/hora")).toHaveValue(102.57);

    change("Valor/hora", "100");
    change("Nome do trabalho", "Site");
    change("Tarefa 1", "Layout");
    change("Horas 1", "10");
    fireEvent.click(screen.getByRole("button", { name: "Tarefa" }));
    change("Horas 2", "5");
    change("Contingência (%)", "10");

    fireEvent.click(screen.getByRole("button", { name: "Copiar texto" }));
    await waitFor(() => expect(writeText).toHaveBeenCalled());
    const text = writeText.mock.calls[0][0] as string;
    // 10h × 1.2 + 5h × 1.2 = 18h → R$ 1.800 + 10% = R$ 1.980
    expect(text).toContain("Estimativa — Site");
    expect(text).toContain("• Layout: 12h");
    expect(text).toContain("• Tarefa 2: 6h");
    expect(text).toContain("Total: 18h (~3 dias úteis)");
    expect(text).toMatch(/Valor: R\$\s1\.980,00/);
    expect(text).not.toMatch(/×|contingência/i);
    expect(await screen.findByText("Texto copiado.")).toBeInTheDocument();
  });
});
