import type { ComponentProps } from "react";
import { AssessmentPanel } from "@/components/assessment/assessment-panel";
import { ExercisesPanel } from "./exercises-panel";

/** What opens beside a tutorial: its exercises to practice, or its questions worth a grade. */
export const TutorialPanel = ({
  assessment,
  title,
  ...props
}: ComponentProps<typeof ExercisesPanel> & {
  assessment?: { documentId: string };
}) =>
  assessment ? (
    <AssessmentPanel {...props} documentId={assessment.documentId} />
  ) : (
    <ExercisesPanel {...props} title={title} />
  );
