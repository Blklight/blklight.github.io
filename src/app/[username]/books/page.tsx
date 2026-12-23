"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";
import { AppFooter } from "@/components/app-footer";
import { Navbar } from "@/components/navbar";
import { BookShelfView } from "@/features/books/book-shelf-view";

export default function Route() {
  return (
    <Suspense>
      <Navbar />
      <Page />
      <AppFooter />
    </Suspense>
  );
}

function Page() {
  const { username } = useParams<{ username: string }>();
  return (
    <main>
      <BookShelfView username={username} />
    </main>
  );
}
