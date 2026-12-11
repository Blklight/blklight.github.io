import { ProfilePanel } from "@/features/account/components/profile-panel";

// RequireAuth renders nothing on the server, so this page cannot be validated as instant.
export const instant = false;

export default function Page() {
  return <ProfilePanel />;
}
