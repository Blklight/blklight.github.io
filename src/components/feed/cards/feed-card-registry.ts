import type { BentoCardDef } from "@/components/bento/bento-layout";
import type { FeedCardType } from "@/features/documents/to-bento-item";
import type { DocumentCard } from "@/types/api.types";
import {
  CoverCard,
  HeadlineCard,
  MediaCard,
  PaperCard,
  StampCard,
  TextCard,
} from "./feed-cards";
import { BackdropCard, SimpleCard, VerticalCard } from "./models/allnew-cards";
import { HudCard } from "./models/hud-card";

/** Feed card models and the bento sizes each one takes (weights). */
export const FEED_CARDS = {
  text: { component: TextCard },
  paper: { component: PaperCard, sizes: { "1x1": 2, "1x2": 1 } },
  cover: {
    component: CoverCard,
    sizes: { "2x1": 1, "1x2": 1 },
    featuredSize: "2x2",
  },
  media: { component: MediaCard, sizes: { "1x2": 2, "2x1": 1 } },
  stamp: { component: StampCard, sizes: { "2x1": 1, "1x2": 1 } },
  headline: { component: HeadlineCard, sizes: { "1x1": 1, "2x1": 1 } },
  hud: { component: HudCard, sizes: { "1x2": 1, "2x2": 1 } },
  backdrop: { component: BackdropCard, sizes: { "1x2": 1, "2x2": 1 } },
  vertical: { component: VerticalCard, sizes: { "1x2": 1 } },
  simple: { component: SimpleCard, sizes: { "1x1": 1, "2x1": 1 } },
} as const satisfies Record<FeedCardType, BentoCardDef<DocumentCard>>;
