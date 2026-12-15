import { NotebookGraph } from "@/components/notebook/notebook-graph";

// RequireAuth renders nothing on the server, so this page cannot be validated as instant.
export const instant = false;

export default function Page() {
  return <NotebookGraph />;
}
