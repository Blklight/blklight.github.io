"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { Badge } from "@/components/badge";
import { BadgeStage } from "@/components/onboarding/badge-stage";
import { Button } from "@/components/ui/button";
import { ChamferButton } from "@/components/ui/chamfer-button";
import { useCurrentProfile } from "@/features/profile/queries";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { ProfileMe } from "@/types/api.types";
import { useProfileForm } from "../use-profile-form";
import { AboutFields } from "./about-fields";
import { AvatarSection } from "./avatar-section";
import { CoverSection } from "./cover-section";
import { EditBlock } from "./edit-block";
import { ExperiencePanel } from "./experience-panel";
import { LinksFields } from "./links-fields";
import { PassportPanel } from "./passport-panel";

export const EDIT_TABS = [
  "images",
  "about",
  "links",
  "experience",
  "passport",
] as const;
export type EditTab = (typeof EDIT_TABS)[number];

/** /profile/edit: the public profile's editor, apart from the account's sensitive settings. */
export function ProfileEditPage() {
  const t = useTranslations("account");
  const user = useAuthStore((s) => s.user);
  const { data: profile } = useCurrentProfile(Boolean(user));
  if (!profile)
    return <p className="p-10 text-sm text-muted-foreground">{t("loading")}</p>;
  return <Editor key={profile.username} profile={profile} />;
}

function Editor({ profile }: { profile: ProfileMe }) {
  const t = useTranslations("profileEdit");
  const ta = useTranslations("account");
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const fromUrl = params.get("tab");
  const tab: EditTab = EDIT_TABS.includes(fromUrl as EditTab)
    ? (fromUrl as EditTab)
    : "images";
  const tabsRef = useRef<HTMLDivElement>(null);
  // On a narrow screen the open tab may be past the edge of the row.
  useEffect(() => {
    const row = tabsRef.current;
    const open = row?.children[EDIT_TABS.indexOf(tab)];
    if (!row || !open) return;
    const { left, width } = open.getBoundingClientRect();
    const box = row.getBoundingClientRect();
    row.scrollLeft += left - box.left - (box.width - width) / 2;
  }, [tab]);
  const { form, submit } = useProfileForm(profile);
  const { isDirty, isSubmitting, isSubmitSuccessful, errors } = form.formState;
  const name = form.watch("displayName").trim() || profile.username;

  const status = errors.root
    ? { text: errors.root.message, tone: "text-destructive" }
    : isDirty
      ? { text: t("unsaved"), tone: "text-muted-foreground" }
      : isSubmitSuccessful
        ? { text: ta("profileSaved"), tone: "text-muted-foreground" }
        : null;

  return (
    <main className="w-full px-4 py-6 md:px-10 md:py-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-muted-foreground">
            blklight.dev/{profile.username}
          </p>
          <h1 className="mt-1 font-mono text-4xl font-bold uppercase leading-[0.95] tracking-tight md:text-5xl">
            {t("title")}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <p
            aria-live="polite"
            className={cn("font-mono text-xs", status?.tone)}
          >
            {status?.text}
          </p>
          <Button
            variant="ghost"
            className="rounded-xs"
            nativeButton={false}
            render={<Link href={`/${profile.username}`} />}
          >
            {t("viewProfile")} <ArrowUpRight />
          </Button>
          <ChamferButton
            size="md"
            corner="br"
            disabled={!isDirty || isSubmitting}
            onClick={() => void submit()}
            className="group bg-foreground font-mono text-xs uppercase tracking-wider text-background hover:bg-foreground/85"
          >
            {isSubmitting ? ta("saving") : ta("save")}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </ChamferButton>
        </div>
      </header>

      <div
        ref={tabsRef}
        role="tablist"
        aria-label={t("parts")}
        className="mb-10 flex overflow-x-auto border-2 [scrollbar-width:none] border-foreground"
      >
        {EDIT_TABS.map((id, i) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() =>
              router.replace(
                id === "images" ? pathname : `${pathname}?tab=${id}`,
                {
                  scroll: false,
                },
              )
            }
            className={cn(
              "flex h-11 flex-1 shrink-0 items-center justify-center gap-2 border-r border-foreground px-4 font-mono text-xs uppercase tracking-widest outline-none last:border-r-0 focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50 sm:flex-none sm:px-6 sm:last:border-r",
              tab === id ? "bg-foreground text-background" : "hover:bg-muted",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "tabular-nums",
                tab === id ? "text-background/70" : "text-muted-foreground",
              )}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            {t(`tabs.${id}`)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_25rem]">
        <div role="tabpanel" aria-label={t(`tabs.${tab}`)} className="min-w-0">
          {tab === "images" && (
            <div className="flex flex-col">
              <EditBlock title={ta("photo")} lead={t("photoLead")}>
                <AvatarSection username={profile.username} />
              </EditBlock>
              <EditBlock title={ta("cover")} lead={ta("coverLead")}>
                <CoverSection username={profile.username} />
              </EditBlock>
            </div>
          )}
          {(tab === "about" || tab === "links") && (
            <form onSubmit={submit} noValidate>
              {tab === "about" ? (
                <AboutFields form={form} />
              ) : (
                <LinksFields form={form} />
              )}
            </form>
          )}
          {tab === "experience" && <ExperiencePanel />}
          {tab === "passport" && <PassportPanel username={profile.username} />}
        </div>
        <div className="lg:sticky lg:top-20 lg:self-start">
          <BadgeStage>
            <Badge
              data={{
                name,
                handle: profile.username,
                avatarUrl: profile.avatarUrl,
                memberSince: profile.createdAt,
                // shortcut: no member number from the API yet; show it once there is one.
                memberId: "—",
              }}
            />
          </BadgeStage>
          <p className="mt-2 flex items-center justify-between gap-3 font-mono text-xs text-muted-foreground">
            {t("badgeCaption")}
            <span className="-rotate-3 border border-foreground px-1.5 py-0.5 text-[0.6875rem] uppercase tracking-wider text-foreground">
              {t("badgeSoon")}
            </span>
          </p>
        </div>
      </div>
    </main>
  );
}
