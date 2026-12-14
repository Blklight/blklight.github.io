import { AppsPanel } from "@/features/account/components/apps-panel";

// RequireAuth renders nothing on the server, so this page cannot be validated as instant.
export const instant = false;

export default function Page() {
  return <AppsPanel />;
}
