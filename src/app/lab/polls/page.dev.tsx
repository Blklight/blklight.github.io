import type { Metadata } from "next";
import { PollsLab } from "./polls-lab";

export const metadata: Metadata = { title: "Enquete · Lab" };

export default function PollsPage() {
  return <PollsLab />;
}
