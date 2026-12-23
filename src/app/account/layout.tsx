import { AppFooter } from "@/components/app-footer";
import { Navbar } from "@/components/navbar";
import { RequireAuth } from "@/components/require-auth";
import { AccountShell } from "@/features/account/components/account-shell";

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth>
      <Navbar />
      <section className="min-h-[calc(100dvh-4.125rem)]">
        <AccountShell>{children}</AccountShell>
      </section>
      <AppFooter />
    </RequireAuth>
  );
}
