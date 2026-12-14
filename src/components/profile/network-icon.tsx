import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import { networkOf } from "./social-links";

/** A network's svgl mark (with its dark-surface variant), a monogram, or a globe for the site. */
export function NetworkIcon({
  network,
  className,
}: {
  network: string;
  className?: string;
}) {
  const n = networkOf(network);
  if (!n?.icon)
    return n && n.key !== "website" ? (
      <span
        aria-hidden
        className={cn(
          "grid size-4 shrink-0 place-items-center rounded-xs bg-foreground font-mono text-[0.625rem] font-bold text-background",
          className,
        )}
      >
        {n.label[0]}
      </span>
    ) : (
      <Globe className={cn("size-4 shrink-0", className)} aria-hidden />
    );
  return (
    <>
      {/* biome-ignore lint/performance/noImgElement: tiny static SVGs, no optimization to gain */}
      <img
        src={`/social/${n.icon}.svg`}
        alt=""
        className={cn("size-4 shrink-0", n.dark && "dark:hidden", className)}
      />
      {n.dark && (
        // biome-ignore lint/performance/noImgElement: tiny static SVGs, no optimization to gain
        <img
          src={`/social/${n.icon}-on-dark.svg`}
          alt=""
          className={cn("hidden size-4 shrink-0 dark:block", className)}
        />
      )}
    </>
  );
}
