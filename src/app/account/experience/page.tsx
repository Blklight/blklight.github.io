import { ExperiencePanel } from "@/features/account/components/experience-panel";

// RequireAuth renders nothing on the server, so this page cannot be validated as instant.
export const instant = false;

export default function Page() {
  return <ExperiencePanel />;
}
