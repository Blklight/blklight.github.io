"use client";

import { ScrollFade } from "@animate-ui/react/primitives/effects/scroll-fade";
import { Tilt, TiltContent } from "@animate-ui/react/primitives/effects/tilt";
import { Check, ChevronLeft } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";
import { ChamferButton } from "@/components/ui/chamfer-button";
import type { Corner } from "@/components/ui/chamfer-utils";
import { useFillet } from "@/components/ui/fillet-card";
import { cn } from "@/lib/utils";
import type { PlatformApp } from "@/types/api.types";
import { useAppMeta } from "./app-meta";
import { CornerBrackets } from "./corner-brackets";

// Tilt sets preserve-3d on its wrapper; nested under the flip's own 3D context,
// Firefox then hit-tests the wrapper instead of the card. Flat keeps the tilt visible.
export const FLAT = { transformStyle: "flat" } as const;

interface Props {
  app: PlatformApp;
  selected?: boolean;
  onToggle?: () => void;
  /** Names of the apps this one pairs with (`pairsWith` resolved against the catalog). */
  pairs?: string[];
  /** Takes the place of the description, which the back has in full. */
  art?: React.ReactNode;
}

/**
 * App ficha, after the Tally cards: colored stock with grain, registration
 * marks around the label and the name, and an ink bar that turns the card
 * over to what the app does.
 */
export const SimpleFlipCard = ({
  app,
  selected = false,
  onToggle,
  pairs = [],
  art,
}: Props) => {
  const t = useTranslations("onboarding");
  const format = useFormatter();
  const appMeta = useAppMeta();
  const [flipped, setFlipped] = useState(false);
  const meta = appMeta(app);
  const locked = !meta.available;

  const flip = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setFlipped((f) => !f);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!locked) onToggle?.();
    }
  };

  const cover = (
    <>
      {locked && <LockedVeil />}
      <div className="relative flex items-center justify-between gap-2">
        <span className="px-2 py-1 text-xs uppercase">{meta.tagline}</span>
        {locked ? <SoonStamp /> : <SelectMark selected={selected} />}
      </div>

      <div className={cn("relative p-3", art ? "mt-4" : "mt-8")}>
        <CornerBrackets size="size-3" className="opacity-80" />
        <h3 className="font-mono text-3xl font-medium uppercase wrap-break-word">
          {meta.name}
        </h3>
        {!art && (
          <p className="mt-1 text-sm opacity-80 line-clamp-2">
            {meta.description}
          </p>
        )}
      </div>
    </>
  );

  return (
    <Tilt
      maxTilt={8}
      perspective={1000}
      style={FLAT}
      className="group relative"
    >
      <TiltContent
        className={cn(
          "perspective-1000 relative",
          art ? "h-[27.5rem]" : "h-96",
        )}
      >
        {/* biome-ignore lint/a11y/useSemanticElements: card 3D com conteúdo em bloco e botão interno não cabe em <button> */}
        <div
          role="button"
          tabIndex={0}
          aria-pressed={locked ? undefined : selected}
          aria-disabled={locked || undefined}
          aria-label={meta.name}
          onClick={locked ? undefined : onToggle}
          onKeyDown={handleKey}
          className={cn(
            "relative w-full h-full preserve-3d transition-transform duration-500 ease-out rounded-[1.25rem] outline-none focus-visible:outline-3 focus-visible:outline-solid focus-visible:outline-foreground focus-visible:outline-offset-4 motion-reduce:transition-none",
            !locked && "cursor-pointer",
          )}
          style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
        >
          <FichaFace
            corner="br"
            paper={meta.accent.paper}
            selected={selected}
            hidden={flipped}
          >
            {cover}

            {art ?? <div className="flex-1" />}

            <ChamferButton
              onClick={flip}
              onKeyDown={(e) => e.stopPropagation()}
              aria-label={t("aboutApp", { name: meta.name })}
              corner="br"
              className={cn(
                "w-full bg-dark text-light hover:bg-dark/85",
                art ? "mt-4" : "mt-6",
              )}
            >
              {t("aboutTheApp")}
            </ChamferButton>
          </FichaFace>

          <FichaFace
            corner="bl"
            paper={meta.accent.paper}
            selected={selected}
            back
            hidden={!flipped}
          >
            {locked && <LockedVeil />}
            <div className="relative flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={flip}
                onKeyDown={(e) => e.stopPropagation()}
                className="pointer-events-auto -ml-1 inline-flex items-center gap-1 rounded-xs px-1 py-1 text-sm hover:bg-dark/10 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-current cursor-pointer"
              >
                <ChevronLeft aria-hidden className="size-4" />
                {t("back")}
              </button>
              <span className="text-xs uppercase opacity-70">
                {locked ? t("soon") : t("available")}
              </span>
            </div>

            <div className="relative mt-4 flex min-h-0 flex-1 flex-col">
              <CornerBrackets size="size-3" className="opacity-80" />
              <ScrollFade
                size={24}
                shrink={0}
                className="pointer-events-auto min-h-0 flex-1 p-4 scrollbar-none"
              >
                <p className="text-base leading-relaxed">{meta.description}</p>
                {meta.features.length > 0 && (
                  <p className="mt-4 text-sm leading-relaxed opacity-80">
                    {joinFeatures(meta.features, (items) => format.list(items))}
                    .
                  </p>
                )}
              </ScrollFade>
            </div>
            {meta.idealFor && (
              <p className="pt-5 text-xs">
                <span className="opacity-70">{t("idealFor")} </span>
                {meta.idealFor}
              </p>
            )}
            {pairs.length > 0 && (
              <p className="pt-1 text-xs">
                <span className="opacity-70">{t("pairsWith")} </span>
                {format.list(pairs)}
              </p>
            )}
            <div className="relative mt-3 flex items-center justify-between text-xs">
              <span className="opacity-70">
                {locked
                  ? t("cantActivate")
                  : selected
                    ? t("selected")
                    : t("clickToSelect")}
              </span>
              {locked ? <SoonStamp /> : <SelectMark selected={selected} />}
            </div>
          </FichaFace>
        </div>
      </TiltContent>
    </Tilt>
  );
};

// "A", "B", "C" -> "A, b e c" / "A, b, and c": the features read as one sentence.
const joinFeatures = (items: string[], list: (items: string[]) => string) => {
  const [first = "", ...rest] = items;
  return list([
    first,
    ...rest.map((item) => item.charAt(0).toLowerCase() + item.slice(1)),
  ]);
};

// Hatched, washed-out stock: reads as "not yet" before the label does.
export const LockedVeil = () => (
  <span
    aria-hidden
    className="absolute inset-0 bg-light/45 bg-[repeating-linear-gradient(135deg,transparent_0_9px,rgb(0_0_0/0.07)_9px_11px)]"
  />
);

export const SoonStamp = ({ className }: { className?: string }) => {
  const t = useTranslations("onboarding");
  return (
    <span
      className={cn(
        "-rotate-6 shrink-0 border-2 border-dark px-1.5 py-0.5 font-mono text-[0.7rem] font-semibold uppercase tracking-wider",
        className,
      )}
    >
      {t("soon")}
    </span>
  );
};

export const SelectMark = ({
  selected,
  className,
}: {
  selected: boolean;
  className?: string;
}) => (
  <span
    aria-hidden
    className={cn(
      "size-6 shrink-0 rounded-[3px] border-2 border-dark flex items-center justify-center",
      selected && "bg-dark text-light",
      className,
    )}
  >
    {selected && <Check className="size-3.5" strokeWidth={3} />}
  </span>
);

interface FichaFaceProps {
  corner: Corner;
  paper: string;
  selected?: boolean;
  back?: boolean;
  // Face turned away: some browsers still hit-test it through backface-visibility in nested 3D.
  hidden?: boolean;
  size?: "md" | "lg";
  className?: string;
  children: React.ReactNode;
}

// Back face cut is mirrored (bl): flipped around Y, the physical card's br corner lands bottom-left.
export const FichaFace = ({
  corner,
  paper,
  selected = false,
  back,
  hidden,
  size = "lg",
  className,
  children,
}: FichaFaceProps) => {
  const [outerRef, outerClip] = useFillet([corner], size, 6, 0, 20);
  const [innerRef, innerClip] = useFillet([corner], size, 6, 3, 17);
  return (
    <div
      ref={outerRef}
      inert={hidden}
      style={{ clipPath: outerClip }}
      className={cn(
        "absolute inset-0 backface-hidden p-[3px] transition-colors duration-200",
        back && "rotate-y-180",
        hidden && "pointer-events-none",
        selected ? "bg-dark" : paper,
      )}
    >
      <div
        ref={innerRef}
        style={{ clipPath: innerClip }}
        className={cn(
          "relative h-full overflow-hidden text-dark background-texture",
          paper,
        )}
      >
        <div
          className={cn(
            "relative h-full flex flex-col p-6 pointer-events-none [&_button]:pointer-events-auto",
            className,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
