import { InvoicesShell } from "@/features/invoices/components/ui";
import { Calculator } from "./calculator";

// RequireAuth (in InvoicesShell) renders nothing on the server, so this page cannot be validated as instant.
export const instant = false;

export default function CalculatorPage() {
  return (
    <InvoicesShell>
      <Calculator />
    </InvoicesShell>
  );
}
