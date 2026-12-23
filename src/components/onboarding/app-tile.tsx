"use client";

import { Tilt, TiltContent } from "@animate-ui/react/primitives/effects/tilt";
import Link from "next/link";
import type { PlatformApp } from "@/types/api.types";
import { useAppMeta } from "./app-meta";
import { FichaFace, SelectMark } from "./simple-flip-card";

interface Props {
  app: Pick<PlatformApp, "id" | "slug" | "name" | "description">;
  /** Shows the checked mark beside the app icon. */
  selected?: boolean;
  href?: string;
}

/**
 * Small square ficha: only the app's icon and name, with the onboarding card's
 * paper and tilt. What the app does is told by the full card.
 */
export const AppTile = ({ app, selected = false, href }: Props) => {
  const appMeta = useAppMeta();
  const meta = appMeta(app);
  const Icon = meta.icon;

  return (
    <Tilt
      maxTilt={8}
      perspective={800}
      className="group relative aspect-square"
    >
      <TiltContent className="relative size-full">
        <FichaFace
          corner="br"
          size="md"
          paper={meta.accent.paper}
          selected={selected}
          className="flex flex-col p-3 sm:p-4"
        >
          <div className="flex items-start justify-between gap-2">
            {Icon && <Icon className="size-7 shrink-0" strokeWidth={1.5} />}
            {selected && (
              <SelectMark selected className="size-4 [&_svg]:size-2.5" />
            )}
          </div>
          <p className="mt-auto font-mono text-sm sm:text-base font-medium leading-tight wrap-break-word group-hover:underline underline-offset-2">
            {meta.name}
          </p>
        </FichaFace>
      </TiltContent>
      {href && (
        <Link
          href={href}
          aria-label={meta.name}
          className="absolute inset-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground"
        />
      )}
    </Tilt>
  );
};
