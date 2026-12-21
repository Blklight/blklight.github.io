import type { Metadata } from "next";
import { ProjectLab } from "./project-lab";

export const metadata: Metadata = { title: "Projeto · Lab" };

export default function ProjectPage() {
  return <ProjectLab />;
}
