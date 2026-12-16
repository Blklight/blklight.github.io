import { ArchivedPages } from "@/components/notebook/archived-pages";

// RequireAuth renders nothing on the server, so this page cannot be validated as instant.
export const instant = false;

export default function Page() {
  return <ArchivedPages />;
}
