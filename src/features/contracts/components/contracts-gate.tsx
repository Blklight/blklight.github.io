import { GatedPage } from "@/features/apps/components/gated-page";

/** The contract editor is the "contracts" app; signing never goes through here. */
export function ContractsGate({ children }: { children: React.ReactNode }) {
  return (
    <GatedPage slug="contracts" copy="contracts.app">
      {children}
    </GatedPage>
  );
}
