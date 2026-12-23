import { AsciiArt } from "./ascii-art";
import { contractScene } from "./contract";
import { notebookScene } from "./notebook";
import { quillScene } from "./quill";
import type { AsciiScene } from "./raster";
import { receiptScene } from "./receipt";

const ART: Record<string, { scene: AsciiScene; duration: number }> = {
  publisher: { scene: quillScene, duration: 5200 },
  notebook: { scene: notebookScene, duration: 3200 },
  invoices: { scene: receiptScene, duration: 4200 },
  contracts: { scene: contractScene, duration: 4800 },
};

/** An app's drawing, for the space its card leaves under the name; null when it has none. */
export const appArt = (slug: string, className: string) =>
  Object.hasOwn(ART, slug) ? (
    <AsciiArt {...ART[slug]} className={className} />
  ) : null;
