"use client";

import { useParams } from "next/navigation";
import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { RequireAuth } from "@/components/require-auth";
import { PublishPage } from "@/features/publish/publish-page";

/** Pre-publication: feed card, category and tags, when to publish. */
export default function DocumentPublishPage() {
  return (
    <RequireAuth>
      <Navbar />
      <Suspense>
        <Publish />
      </Suspense>
    </RequireAuth>
  );
}

function Publish() {
  const { id } = useParams<{ id: string }>();
  return <PublishPage id={id} />;
}
