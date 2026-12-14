/** One part of an editor tab: title and lead on the left, fields on the right, an ink rule between parts. */
export function EditBlock({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-4 border-t border-foreground py-8 first:border-t-0 first:pt-0 xl:grid-cols-[12rem_minmax(0,1fr)] xl:gap-10">
      <div>
        <h2 className="font-mono text-sm font-bold uppercase tracking-wider">
          {title}
        </h2>
        {lead && <p className="mt-1 text-sm text-muted-foreground">{lead}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function EditLabel({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted-foreground"
    >
      {children}
    </label>
  );
}
