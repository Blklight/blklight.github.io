import { SIGNATURE_LABEL } from "@/features/documents/design/signature";
import { cn } from "@/lib/utils";
import type { SignatureMode } from "../signature-area";

export interface SignatureAreaLabels {
  name: string;
  document: string;
  awaiting: string;
  footer: string;
}

const BLANK = "______________________________";

/**
 * A signature area: the party's role, name and document over the textured
 * box of the platform signature. Platform: waits for the in-app signature.
 * External: empty, the target for a stamp placed outside (gov.br). Handwritten:
 * a line inside the box to sign the printed copy. No hooks: the reader
 * renders it on the server and the editor's node view on the client.
 */
export function SignatureArea({
  mode,
  role,
  name,
  document,
  labels,
  color,
  signed,
}: {
  mode: SignatureMode;
  /** Text, or the editor's inputs for an area typed by hand. */
  role: React.ReactNode;
  name: React.ReactNode;
  document: React.ReactNode;
  labels: SignatureAreaLabels;
  /** The paper's text color, when the theme sets one. */
  color?: string;
  /** Platform signature of this party: the stamp inside the box. */
  signed?: { name: string; document: string; date: string } | null;
}) {
  const ink = color ? { color } : undefined;
  return (
    <div className="not-prose my-8 break-inside-avoid font-mono" style={ink}>
      <div className="text-base font-bold uppercase tracking-wide">{role}</div>
      <div className="text-sm">
        <span className="uppercase opacity-60">{labels.name}: </span>
        <span className="font-bold uppercase">{name || BLANK}</span>
      </div>
      <div className="mb-2 text-sm">
        <span className="uppercase opacity-60">{labels.document}: </span>
        <span className="font-bold uppercase">{document || BLANK}</span>
      </div>

      <div className="background-texture relative flex min-h-28 items-center justify-center bg-muted-foreground/10">
        {mode === "platform" &&
          (signed ? (
            <div className="mx-3 my-3 max-w-[calc(100%-1.5rem)] break-words border border-current px-2 py-1 text-center">
              <div className="text-[9px] uppercase">{SIGNATURE_LABEL}</div>
              <div className="text-sm font-bold uppercase">{signed.name}</div>
              <div className="text-xs">{signed.document}</div>
              <div className="text-xs">{signed.date}</div>
              <div className="mt-1 text-[9px] uppercase">Blklight</div>
            </div>
          ) : (
            <span className="text-[10px] uppercase tracking-widest opacity-50">
              {labels.awaiting}
            </span>
          ))}
        {mode === "handwritten" && (
          <span
            aria-hidden
            className="absolute inset-x-8 bottom-6 h-px bg-current opacity-70"
          />
        )}
        {(["tl", "tr", "br", "bl"] as const).map((pos) => (
          <span
            key={pos}
            aria-hidden
            className={cn(
              "absolute size-6 border-current opacity-40",
              pos === "tl" && "top-0 left-0 border-t-2 border-l-2",
              pos === "tr" && "top-0 right-0 border-t-2 border-r-2",
              pos === "br" && "right-0 bottom-0 border-r-2 border-b-2",
              pos === "bl" && "bottom-0 left-0 border-b-2 border-l-2",
            )}
          />
        ))}
      </div>

      <div className="mt-0.5 flex items-center">
        <span aria-hidden className="h-px w-full bg-current opacity-40" />
        <span className="text-nowrap text-sm uppercase opacity-60">
          {labels.footer}
        </span>
      </div>
    </div>
  );
}
