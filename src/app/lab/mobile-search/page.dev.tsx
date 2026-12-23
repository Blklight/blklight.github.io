import type { Metadata } from "next";
import Image from "next/image";
import { MobileSearch } from "@/components/mobile-search";

export const metadata: Metadata = { title: "Busca no celular · Lab" };

export default function MobileSearchPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-2xl font-bold tracking-tight">Busca no celular</h1>
      <p className="mt-2 mb-6 text-sm text-muted-foreground">
        A barra abaixo imita a do site. Toque na lupa.
      </p>
      <div className="flex h-12 items-center border border-foreground bg-background px-3">
        <Image
          src="/blklight-black.svg"
          alt=""
          width={18}
          height={18}
          className="dark:invert"
        />
        <MobileSearch className="ml-auto" />
      </div>
    </main>
  );
}
