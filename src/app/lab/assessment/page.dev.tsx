import type { Metadata } from "next";
import { AssessmentLab } from "./assessment-lab";

export const metadata: Metadata = { title: "Avaliação e Passaporte · Lab" };

export default function AssessmentPage() {
  return <AssessmentLab />;
}
