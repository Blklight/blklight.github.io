"use client";

import { Lock } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookShelfView } from "@/features/books/book-shelf-view";
import { TrailShelfView } from "@/features/dossier/trail-shelf-view";
import { ExperiencePanel } from "@/features/profile/components/experience-panel";
import { ProfileEditor } from "@/features/profile/components/profile-editor";
import { useProfile } from "@/features/profile/queries";
import type { ProfilePublic } from "@/types/api.types";
import { ProfileAbout } from "./profile-about";
import { ProfileDocuments } from "./profile-documents";
import { ProfileExperience } from "./profile-experience";
import { ProfileHeader } from "./profile-header";

const TABS = ["documents", "books", "trails", "experience"] as const;
type Tab = (typeof TABS)[number];

/**
 * The backend redacts a private profile by nulling bio/socialLinks and
 * stamping createdAt with the epoch, so a 1970 "member since" is the tell for
 * "this copy is redacted", never a real join date.
 */
function joinedDate(createdAt: string): Date | null {
  const time = Date.parse(createdAt);
  if (Number.isNaN(time) || time <= 0) return null;
  return new Date(time);
}

interface ProfileViewProps {
  username: string;
  /** Profile fetched by the Server Component; avoids a second round-trip. */
  initialProfile: ProfilePublic;
}

export function ProfileView({ username, initialProfile }: ProfileViewProps) {
  const t = useTranslations("profile");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { data: profile, isFetching } = useProfile(username, {
    initialData: initialProfile,
  });

  const fromUrl = params.get("tab");
  const tab: Tab = TABS.includes(fromUrl as Tab)
    ? (fromUrl as Tab)
    : "documents";
  const go = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(patch))
      value === null ? next.delete(key) : next.set(key, value);
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };
  const selectTab = (value: Tab) =>
    go({ tab: value === "documents" ? null : value });

  // The Server Component always hands over a copy, so this only narrows the type.
  if (!profile) return <AccessSkeleton />;

  // A private author the viewer is not an accepted follower of is an explicit
  // state, not missing data: the backend nulls the bio and the documents query
  // answers with an empty page, so neither may be rendered as "nothing here".
  const isBlocked =
    profile.isPrivate && !profile.isSelf && profile.followStatus !== "accepted";

  // The server has no session, so a private profile arrives redacted. Hold the
  // decision until the revalidation (which carries the Bearer token) lands,
  // otherwise an accepted follower or the owner would see the private state flash.
  const isResolvingAccess = profile.isPrivate && isFetching;
  const joined = joinedDate(profile.createdAt);
  const editing = profile.isSelf && params.get("edit") === "1";

  return (
    <div className="flex flex-col gap-8">
      <ProfileHeader
        profile={profile}
        joined={joined}
        showWork={!isResolvingAccess && !isBlocked}
        editing={editing}
        onEditingChange={(on) => go({ edit: on ? "1" : null })}
      />

      <div className="grid gap-10 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)]">
        {isResolvingAccess ? (
          <AccessSkeleton />
        ) : editing ? (
          <ProfileEditor />
        ) : (
          <ProfileAbout profile={profile} joined={joined} />
        )}
        <div className="min-w-0">
          {isResolvingAccess ? (
            <AccessSkeleton />
          ) : isBlocked ? (
            <section className="flex flex-col items-start gap-2 border border-border p-6">
              <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                <Lock className="h-4 w-4" aria-hidden />
                {t("private")}
              </span>
              <p className="text-sm text-muted-foreground">
                {t("privateText")}
              </p>
            </section>
          ) : (
            <Tabs
              value={tab}
              onValueChange={(value) => selectTab(value as Tab)}
            >
              <TabsList
                variant="line"
                className="mb-8 h-auto w-full justify-start gap-6 border-b border-border"
              >
                {TABS.map((value) => (
                  <TabsTrigger
                    key={value}
                    value={value}
                    className="flex-none px-0 pb-2 font-mono text-xs uppercase tracking-widest"
                  >
                    {t(`tabs.${value}`)}
                  </TabsTrigger>
                ))}
              </TabsList>
              <TabsContent value="documents">
                <ProfileDocuments username={username} />
              </TabsContent>
              <TabsContent value="books">
                <BookShelfView username={username} embedded />
              </TabsContent>
              <TabsContent value="trails">
                <TrailShelfView username={username} embedded />
              </TabsContent>
              <TabsContent value="experience">
                {editing ? (
                  <ExperiencePanel />
                ) : (
                  <ProfileExperience
                    username={username}
                    experiences={profile.experiences ?? []}
                    isSelf={profile.isSelf}
                  />
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>
      </div>
    </div>
  );
}

function AccessSkeleton() {
  return (
    <div className="flex flex-col gap-2 border border-border p-6">
      <Skeleton className="h-3 w-28" />
      <Skeleton className="h-3 w-full max-w-md" />
    </div>
  );
}
