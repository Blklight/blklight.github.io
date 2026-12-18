import type { Metadata } from "next";
import { TrailDeskLab } from "./trail-desk-lab";

export const metadata: Metadata = { title: "Mesa da trilha · Lab" };

export default function TrailDeskPage() {
  return <TrailDeskLab />;
}
