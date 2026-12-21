import type { Metadata } from "next";
import { ProjectEditorLab } from "./project-editor-lab";

export const metadata: Metadata = { title: "Editor de projeto · Lab" };

export default function ProjectEditorPage() {
  return <ProjectEditorLab />;
}
