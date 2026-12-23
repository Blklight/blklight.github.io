import { Suspense } from "react";
import { AppFooter } from "@/components/app-footer";
import { Navbar } from "@/components/navbar";
import { RequireAuth } from "@/components/require-auth";
import { ProfileEditPage } from "@/features/profile/components/profile-edit-page";

// RequireAuth renders nothing on the server, so this page cannot be validated as instant.
export const instant = false;

export default function Page() {
  return (
    <RequireAuth>
      <Navbar />
      <Suspense>
        <ProfileEditPage />
      </Suspense>
      <AppFooter />
    </RequireAuth>
  );
}
