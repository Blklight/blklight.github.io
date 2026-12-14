"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { TrailShelfView } from "@/features/dossier/trail-shelf-view";

export default function Route() {
  return (
    <Suspense>
      <Navbar />
      <Page />
    </Suspense>
  );
}

function Page() {
  const { username } = useParams<{ username: string }>();
  return (
    <main>
      <TrailShelfView username={username} />
    </main>
  );
}
