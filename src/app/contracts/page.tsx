import { ContractsPage } from "./contracts-page";

// RequireAuth renders nothing on the server, so this page cannot be validated as instant.
export const instant = false;

export default function Page() {
  return <ContractsPage />;
}
