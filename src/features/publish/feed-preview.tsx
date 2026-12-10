"use client";

import { useTranslations } from "next-intl";
import { type ComponentProps, useMemo, useState } from "react";
import { BentoGrid } from "@/components/bento/bento-grid";
import type { BentoSize } from "@/components/bento/bento-layout";
import type { CardSettings } from "@/components/escrever/publish-card";
import { withCard } from "@/components/escrever/publish-card";
import { FEED_CARDS } from "@/components/feed/cards/feed-card-registry";
import { useFeed } from "@/features/documents/queries";
import {
  feedCardType,
  toBentoItem,
  toBentoItems,
} from "@/features/documents/to-bento-item";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import type { DocumentCard } from "@/types/api.types";

const NEIGHBORS = 3;
const SELF = "self";

/** The document's card among real feed cards, at a size the author picks. */
export function FeedPreview({
  doc,
  settings,
}: {
  doc: DocumentCard;
  settings: CardSettings;
}) {
  const t = useTranslations("publish");
  const isMobile = useIsMobile();
  const data = withCard(doc, settings);
  const type = feedCardType(data);
  const def = FEED_CARDS[type];
  const sizes = Object.keys(
    "sizes" in def ? def.sizes : { "1x1": 1 },
  ) as BentoSize[];
  const [picked, setPicked] = useState<BentoSize | null>(null);
  const size = picked && sizes.includes(picked) ? picked : sizes[0];
  const feed = useFeed({ limit: NEIGHBORS + 1 });
  const neighbors = toBentoItems(
    (feed.data?.pages[0]?.items ?? [])
      .filter((item) => item.id !== doc.id)
      .slice(0, NEIGHBORS),
  );
  // The author's card gets its own entry, so it can be outlined among the others.
  const cards = useMemo(() => {
    const Card = def.component;
    const Outlined = (props: ComponentProps<typeof Card>) => (
      <div className="h-full outline-2 outline-offset-4 outline-foreground">
        <Card {...props} />
      </div>
    );
    return { ...FEED_CARDS, [SELF]: { ...def, component: Outlined } };
  }, [def]);
  const items = [
    ...neighbors.slice(0, 1),
    { ...toBentoItem(data), type: SELF, size },
    ...neighbors.slice(1),
  ];

  return (
    <section aria-label={t("preview")} className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xs font-mono uppercase tracking-wider text-foreground/60">
          {t("preview")}
        </h2>
        {sizes.length > 1 && (
          <fieldset className="flex gap-1">
            <legend className="sr-only">{t("previewSize")}</legend>
            {sizes.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={size === id}
                onClick={() => setPicked(id)}
                className={cn(
                  "border px-2 py-1 font-mono text-[11px] transition-colors cursor-pointer",
                  size === id
                    ? "border-foreground bg-foreground text-background"
                    : "border-foreground/20 hover:border-foreground/60",
                )}
              >
                {id.replace("x", "×")}
              </button>
            ))}
          </fieldset>
        )}
      </div>
      <div
        inert
        className="relative rounded-sm border border-dashed border-foreground/20 p-4"
      >
        <BentoGrid
          items={items}
          cards={cards}
          columns={isMobile ? 1 : 2}
          animate={false}
        />
      </div>
      <p className="text-xs text-foreground/50">{t("previewHint")}</p>
    </section>
  );
}
