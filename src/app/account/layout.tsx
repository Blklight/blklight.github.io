import { Navbar } from "@/components/navbar";
import { RequireAuth } from "@/components/require-auth";
import { TextureOverlay } from "@/components/ui/texture-overlay";
import { AccountShell } from "@/features/account/components/account-shell";

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth>
      <Navbar />
      <section className="bg-light book:bg-sepia dark:bg-dark background-texture rounded-xs relative z-0 min-h-[calc(100dvh-4.125rem)]">
        <TextureOverlay texture="grid" className="mix-blend-overlay" />
        <div className="relative z-10">
          <AccountShell>{children}</AccountShell>
        </div>
      </section>
    </RequireAuth>
  );
}
