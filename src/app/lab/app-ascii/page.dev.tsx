import type { Metadata } from "next";
import { AppAsciiLab } from "./app-ascii-lab";

export const metadata: Metadata = { title: "Arte ASCII nos apps · Lab" };

export default function AppAsciiPage() {
  return <AppAsciiLab />;
}
