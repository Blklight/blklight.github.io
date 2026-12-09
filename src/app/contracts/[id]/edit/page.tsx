import { EditContract } from "./edit-contract";

// RequireAuth (in the layout) renders nothing on the server, so this page cannot be validated as instant.
export const instant = false;

export default function Page() {
  return <EditContract />;
}
