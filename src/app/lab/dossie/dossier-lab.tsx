"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Badge, type BadgeData } from "@/components/badge";
import { setDocParam, StudyDossier } from "@/components/dossier/study-dossier";
import { Navbar } from "@/components/navbar";
import { HoloSeal } from "@/components/stamps/org-stamps";
import { loadArticleBody, prefetchArticleBody } from "@/features/dossier/load-body";
import {
  ARTICLE_STAMPS,
  ARTICLES_BY_ID,
  TRAIL_REACT,
  TRAILS,
} from "@/features/dossier/mock";
import { useProgressStore } from "@/features/dossier/progress-store";
import { trailToDossier } from "@/features/dossier/trail-adapter";
import { useNotesStore } from "@/features/notes/store";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import { DEMO_NOTES } from "./demo-notes";

const AUTHOR = { displayName: "Equipe Blklight", username: "blklight" };
const PUBLISHED_AT = "2026-11-20T12:00:00-03:00";

/** Without a session the lab shows the same mock member as /lab/cracha. */
const MOCK_MEMBER: BadgeData = {
  name: "Marina Alves",
  handle: "marina",
  memberSince: "2026-11-20T12:00:00.000Z",
  memberId: "A1B2C3",
};

/** The reader's badge, scaled down and held still, sealed to the cover. */
function PinnedBadge({ member }: { member: BadgeData }) {
  return (
    <div className="relative h-[20.16rem] w-[14.4rem]">
      <div
        inert
        className="pointer-events-none w-80 origin-top-left scale-[0.72]"
      >
        <Badge data={member} />
      </div>
      <HoloSeal
        data={{
          name: member.name,
          handle: member.handle,
          city: "Membro",
          date: "",
          shortDate: member.memberId,
          ref: "Leitor",
          tagline: "",
          since: "",
          status: "Leitor",
        }}
        rotate={12}
        className="absolute -top-5 -right-6 z-10 w-28"
      />
    </div>
  );
}

const trailOf = (slug: string | null) =>
  TRAILS.find((t) =>
    t.items.some((it) => ARTICLES_BY_ID.get(it.articleId)?.slug === slug),
  );

/** Notes live in memory in the lab: fill the board with samples when the trail has none. */
function useDemoNotes() {
  const add = useNotesStore((s) => s.add);
  useEffect(() => {
    const { notes } = useNotesStore.getState();
    if (notes.some((n) => n.scopeId === TRAIL_REACT.id)) return;
    for (const { sectionId, ...note } of DEMO_NOTES)
      add({
        ...note,
        scopeId: TRAIL_REACT.id,
        color: TRAIL_REACT.sections.find((s) => s.id === sectionId)?.color,
      });
  }, [add]);
}

export function DossierLab() {
  const searchParams = useSearchParams();
  const [initialDoc, setInitialDoc] = useState(() => searchParams.get("doc"));
  const [trailId, setTrailId] = useState(
    () => (trailOf(initialDoc) ?? TRAILS[0]).id,
  );
  const trail = TRAILS.find((t) => t.id === trailId) ?? TRAILS[0];
  const dossier = trailToDossier(trail, ARTICLES_BY_ID);
  const readList = useProgressStore((s) => s.read);
  const read = useMemo(() => new Set(readList), [readList]);
  const markRead = useProgressStore((s) => s.markRead);
  const lastIndex = useProgressStore((s) =>
    dossier.sheets.findIndex((sheet) => sheet.id === s.last[trail.id]),
  );
  useDemoNotes();
  const user = useAuthStore((s) => s.user);
  const member: BadgeData = user
    ? {
        name: user.username,
        handle: user.username,
        memberSince: user.createdAt,
        memberId: user.id.slice(0, 6).toUpperCase(),
      }
    : MOCK_MEMBER;
  return (
    <>
      <Navbar />
      <div
        role="group"
        aria-label="Trilha de exemplo"
        className="fixed right-20 bottom-4 z-60 flex gap-1 font-mono text-[0.65rem] uppercase tracking-widest"
      >
        {TRAILS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={t.id === trailId}
            onClick={() => {
              setDocParam();
              setInitialDoc(null);
              setTrailId(t.id);
            }}
            className={cn(
              "border border-foreground bg-background px-2 py-1",
              t.id === trailId && "bg-foreground text-background",
            )}
          >
            {t.code}
          </button>
        ))}
      </div>
      <StudyDossier
        key={trail.id}
        dossier={dossier}
        scopeId={trail.id}
        readIds={read}
        initialDoc={initialDoc}
        lastIndex={lastIndex}
        defaultAuthor={AUTHOR}
        defaultPublishedAt={PUBLISHED_AT}
        coverAttachment={<PinnedBadge member={member} />}
        stampOf={(sheet) => ARTICLE_STAMPS[sheet.id]}
        getBody={(sheet) => loadArticleBody(sheet.id)}
        prefetchBody={(sheet) => prefetchArticleBody(sheet.id)}
        onRead={(sheet) => markRead(sheet.id, trail.id)}
      />
    </>
  );
}
