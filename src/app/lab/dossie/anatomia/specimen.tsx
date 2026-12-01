import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

const MONO = "font-mono text-[0.65rem] uppercase tracking-[0.2em]";

/** One piece of the dossier on its own plate: name, file, props, then the piece. */
export function Specimen({
  id,
  name,
  file,
  props,
  note,
  children,
}: {
  id: string;
  name: string;
  file: string;
  props: string[];
  note?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-name`}
      className="scroll-mt-20 border-foreground border-t"
    >
      <header className="grid gap-x-8 gap-y-2 py-4 md:grid-cols-[16rem_1fr]">
        <div>
          <h3 id={`${id}-name`} className="font-mono text-lg font-bold">
            {`<${name}>`}
          </h3>
          <p className={cn(MONO, "mt-1 text-muted-foreground normal-case")}>
            {file}
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <ul className="flex flex-wrap gap-1.5" aria-label="Props">
            {props.map((p) => (
              <li
                key={p}
                className="border border-foreground/30 px-1.5 py-0.5 font-mono text-xs"
              >
                {p}
              </li>
            ))}
          </ul>
          {note && <p className="max-w-3xl text-sm text-muted-foreground">{note}</p>}
        </div>
      </header>
      <div className="flex flex-wrap items-start gap-6 overflow-x-auto pb-10">{children}</div>
    </section>
  );
}

/** A labelled state of a piece, side by side with the others. */
export function Variant({
  label,
  className,
  style,
  children,
}: {
  label: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption className={cn(MONO, "text-muted-foreground")}>{label}</figcaption>
      <div className={cn("relative", className)} style={style}>{children}</div>
    </figure>
  );
}

/** A group of plates: one structural layer of the dossier. */
export function Group({
  id,
  index,
  title,
  lead,
  children,
}: {
  id: string;
  index: string;
  title: string;
  lead: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 pt-12">
      <p className={cn(MONO, "text-muted-foreground")}>{index}</p>
      <h2 id={`${id}-title`} className="font-mono text-3xl font-bold uppercase tracking-tight">
        {title}
      </h2>
      <p className="mt-2 mb-6 max-w-3xl text-muted-foreground">{lead}</p>
      {children}
    </section>
  );
}

export interface TreeNode {
  name: string;
  href?: string;
  children?: TreeNode[];
}

/** The composition, top to bottom, each node linking to its plate. */
export function Tree({ nodes }: { nodes: TreeNode[] }) {
  return (
    <ul className="border-foreground/30 border-l pl-4 font-mono text-sm">
      {nodes.map((n) => (
        <li key={n.name} className="py-0.5">
          {n.href ? (
            <a href={n.href} className="underline-offset-4 hover:underline">
              {n.name}
            </a>
          ) : (
            <span className="text-muted-foreground">{n.name}</span>
          )}
          {n.children && <Tree nodes={n.children} />}
        </li>
      ))}
    </ul>
  );
}
