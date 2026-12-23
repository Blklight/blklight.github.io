import type { BentoCardDef } from "@/components/bento/bento-layout";
import type { FeedCardType } from "@/features/documents/to-bento-item";
import type { DocumentCard } from "@/types/api.types";
import { CoverCard } from "./models/cover-card";
import { HeadlineCard } from "./models/headline-card";
import { HudCard } from "./models/hud-card";
import { JornalCard } from "./models/jornal-card";
import { LinhasCard } from "./models/linhas-card";
import { MediaCard } from "./models/media-card";
import { PaperCard } from "./models/paper-card";
import { PastaCard } from "./models/pasta-card";
import { SimpleCard } from "./models/simple-card";
import { TextCard } from "./models/text-card";
import { VerticalCard } from "./models/vertical-card";

/** Feed card models and the bento sizes each one takes (weights). */
export const FEED_CARDS = {
  text: { component: TextCard },
  paper: { component: PaperCard, sizes: { "1x1": 2, "1x2": 1 } },
  cover: {
    component: CoverCard,
    sizes: { "2x1": 1, "1x2": 2, "2x2": 1 },
    featuredSize: "2x2",
  },
  media: { component: MediaCard, sizes: { "1x2": 2, "2x1": 1 } },
  headline: { component: HeadlineCard, sizes: { "1x1": 1, "2x1": 1 } },
  hud: { component: HudCard, sizes: { "1x2": 1, "2x2": 1 } },
  vertical: { component: VerticalCard, sizes: { "1x2": 1 } },
  jornal: { component: JornalCard, sizes: { "1x1": 2, "1x2": 1, "2x1": 1 } },
  pasta: { component: PastaCard, sizes: { "1x1": 1, "1x2": 1, "2x1": 1 } },
  linhas: { component: LinhasCard, sizes: { "1x1": 1, "1x2": 1, "2x1": 1 } },
  simple: { component: SimpleCard, sizes: { "1x1": 1, "2x1": 1 } },
} as const satisfies Record<FeedCardType, BentoCardDef<DocumentCard>>;
