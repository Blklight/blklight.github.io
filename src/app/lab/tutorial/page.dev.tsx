import type { Metadata } from "next";
import { TutorialLab } from "./tutorial-lab";

export const metadata: Metadata = { title: "Tutorial · Lab" };

export default function TutorialPage() {
  return <TutorialLab />;
}
