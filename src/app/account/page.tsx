import { redirect } from "next/navigation";

// RequireAuth renders nothing on the server, so this page cannot be validated as instant.
export const instant = false;

// The public profile is edited on the profile itself; the account opens on security.
export default function Page() {
  redirect("/account/security");
}
