import { PrivacyPanel } from "@/features/account/components/privacy-panel";

// RequireAuth renders nothing on the server, so this page cannot be validated as instant.
export const instant = false;

export default function Page() {
  return <PrivacyPanel />;
}
