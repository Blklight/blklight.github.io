import type { Metadata } from "next";
import { DossierAnatomy } from "./anatomy";

export const metadata: Metadata = { title: "Anatomia do dossiê · Lab" };

export default function AnatomiaPage() {
  return <DossierAnatomy />;
}
