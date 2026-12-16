import { NotebookShell } from "@/components/notebook/notebook-shell";

/** The notebook lives here, not in the pages, so opening another page keeps the bar, tabs and columns in place. */
export default function NotebookPagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <NotebookShell />
      {children}
    </>
  );
}
