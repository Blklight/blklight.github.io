import { OnboardingPage } from "./onboarding-page";

// The onboarding needs the session, which only exists on the client, so this page cannot be validated as instant.
export const instant = false;

export default function Page() {
  return <OnboardingPage />;
}
