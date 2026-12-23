import type { ReactNode } from "react";

/** Section heading over a full-width rule, with room for an action on the right. */
export function SectionTitle({
  id,
  action,
  children,
}: {
  id: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b-2 border-foreground pb-2">
      <h2 id={id} className="font-sans text-xl font-bold tracking-tight">
        {children}
      </h2>
      {action}
    </div>
  );
}
