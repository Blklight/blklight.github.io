import { typeKey } from "@/components/feed/cards/card-theme";
import type { NotePaperColor } from "./filed";

const BY_TYPE: Partial<Record<string, NotePaperColor>> = {
  article: "amarelo",
  tutorial: "laranja",
  project: "magenta",
};

/** A source wears its document type's paper (article yellow, tutorial orange, project magenta). */
export const sourcePaper = (typeName: string): NotePaperColor =>
  BY_TYPE[typeKey(typeName)] ?? "azul";
