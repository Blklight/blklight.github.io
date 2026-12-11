import { Suspense } from "react";
import { SecurityPanel } from "@/features/account/components/security-panel";

// RequireAuth renders nothing on the server, so this page cannot be validated as instant.
export const instant = false;

export default function Page() {
  return (
    <Suspense>
      <SecurityPanel />
    </Suspense>
  );
}
