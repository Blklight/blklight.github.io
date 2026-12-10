"use client";

import { ArrowLeft, Check, Loader2, Send, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { type ReactNode, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  type CardSettings,
  PublishCardSection,
  withCard,
} from "@/components/escrever/publish-card";
import { useCurrentAuthorContext } from "@/components/escrever/use-current-author-context";
import { typeKey } from "@/components/feed/cards/card-theme";
import { Button } from "@/components/ui/button";
import {
  useMyDocument,
  usePopularTags,
  usePublishDocument,
  useSaveDocument,
} from "@/features/documents/queries";
import { feedCardType } from "@/features/documents/to-bento-item";
import { useMyOrganizations } from "@/features/organizations/queries";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { DocumentCard, MyDocumentDetail } from "@/types/api.types";
import { CategoryPicker } from "./category-picker";
import { FeedPreview } from "./feed-preview";

const MAX_TAGS = 5;
const STEPS = ["card", "classify", "when"] as const;
type Step = (typeof STEPS)[number];

const choice = (active: boolean) =>
  cn(
    "border px-4 py-3 text-left text-sm font-semibold transition-colors cursor-pointer",
    active
      ? "border-foreground bg-foreground text-background"
      : "border-foreground/20 hover:border-foreground/60",
  );

export function PublishPage({ id }: { id: string }) {
  const t = useTranslations("publish");
  const tc = useTranslations("common");
  const { data, isPending, isError } = useMyDocument(id);
  if (isPending)
    return (
      <output className="block px-4 py-10 font-mono text-sm text-muted-foreground md:px-8">
        {tc("loading")}
      </output>
    );
  if (isError || !data)
    return <p className="px-4 py-10 md:px-8">{t("notFound")}</p>;
  return <PublishForm document={data} />;
}

function PublishForm({ document }: { document: MyDocumentDetail }) {
  const t = useTranslations("publish");
  const te = useTranslations("editor");
  const tk = useTranslations("kinds");
  const tStatus = useTranslations("documentStatus");
  const router = useRouter();
  const author = useCurrentAuthorContext();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data: organizations } = useMyOrganizations(isAuthenticated);
  const { data: popularTags } = usePopularTags(20);
  const save = useSaveDocument(document.id);
  const publish = usePublishDocument(document.id);
  const published = document.status === "published";

  const [categoryId, setCategoryId] = useState<string | null>(
    document.category?.id ?? null,
  );
  const [tags, setTags] = useState<string[]>(document.tags.map((t) => t.name));
  const [tagInput, setTagInput] = useState("");
  const [organizationId, setOrganizationId] = useState<string | null>(
    document.organization?.id ?? null,
  );
  const [cardSettings, setCardSettings] = useState<CardSettings>(
    () => (document.style.cardSettings ?? {}) as CardSettings,
  );
  const [schedule, setSchedule] = useState<"now" | "later">("now");
  const [scheduleAt, setScheduleAt] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const cardDoc = useMemo<DocumentCard>(
    () => ({
      id: document.id,
      title: document.title,
      abstract: document.abstract,
      coverImageUrl: document.coverImageUrl,
      slug: document.slug,
      typeName: typeKey(document.typeName),
      publishedAt: document.publishedAt ?? document.createdAt,
      author: {
        username: author.username ?? "",
        displayName: author.displayName ?? null,
        avatarUrl: null,
      },
      authorship: {
        publicIdentifier: document.authorship?.publicIdentifier ?? "",
      },
      likesCount: 0,
      category: document.category,
      tags: document.tags,
      organization: null,
      style: {
        typography: document.style.typography,
        paperStyle: document.style.paperStyle,
        paperTexture: document.style.paperTexture,
        coverSettings: document.style.coverSettings,
      },
    }),
    [document, author],
  );

  const addTag = (raw: string) => {
    const tag = raw.trim().toLowerCase().replace(/^#/, "");
    setTagInput("");
    if (!tag || tag.length > 30 || tags.includes(tag)) return;
    if (tags.length >= MAX_TAGS) {
      setError(t("tagLimit", { max: MAX_TAGS }));
      return;
    }
    setError(null);
    setTags([...tags, tag]);
  };
  const suggestions = (popularTags ?? []).filter(
    (tag) => !tags.includes(tag.name.toLowerCase()),
  );

  const confirm = async () => {
    if (!categoryId) return;
    setBusy(true);
    setError(null);
    try {
      await save.mutateAsync({
        categoryId,
        tags,
        organizationId,
        cardSettings: { ...cardSettings },
      });
      if (!published) await publish.mutateAsync(document.id);
      toast.success(te(published ? "updated" : "published"));
      router.push(`/${author.username}/${document.slug}`);
    } catch {
      setError(t("error"));
      setBusy(false);
    }
  };

  const summary: Record<Step, string> = {
    card: t(`cardModels.${feedCardType(withCard(cardDoc, cardSettings))}`),
    classify: categoryId ? t("stepDone") : t("required"),
    when: t(schedule === "now" ? "scheduleNow" : "scheduleLater"),
  };

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-20 border-b border-foreground/10 bg-background/90 backdrop-blur-sm">
        <div className="flex items-center gap-4 px-4 py-3 md:px-8">
          <Link
            href={`/edit/${document.id}`}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-foreground/60 hover:text-foreground"
          >
            <ArrowLeft aria-hidden className="size-4" />
            {t("back")}
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-semibold">
              {t("title")}
              <span className="text-foreground/50"> · {document.title}</span>
            </h1>
          </div>
          <span className="hidden border border-foreground/20 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider sm:inline">
            {tk(`${typeKey(document.typeName)}.label`)} ·{" "}
            {tStatus(document.status)}
          </span>
        </div>
      </header>

      <div className="grid gap-8 px-4 py-8 md:px-8 lg:grid-cols-[10rem_minmax(0,1fr)] xl:grid-cols-[10rem_minmax(0,1fr)_minmax(0,1fr)]">
        <nav aria-label={t("steps")} className="hidden lg:block">
          <ol className="sticky top-24 flex flex-col gap-4">
            {STEPS.map((step, index) => (
              <li key={step}>
                <a
                  href={`#step-${step}`}
                  className="group flex gap-3 text-sm hover:text-foreground"
                >
                  <span className="font-mono text-xs text-foreground/40">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex flex-col">
                    <span className="font-semibold group-hover:underline">
                      {t(`stepTitles.${step}`)}
                    </span>
                    <span className="text-xs text-foreground/50">
                      {summary[step]}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex min-w-0 flex-col gap-12">
          <StepSection step="card" index={0} hint={t("cardHint")}>
            <PublishCardSection
              doc={cardDoc}
              settings={cardSettings}
              onChange={setCardSettings}
            />
          </StepSection>

          <div className="xl:hidden">
            <FeedPreview doc={cardDoc} settings={cardSettings} />
          </div>

          <StepSection step="classify" index={1}>
            <div className="flex flex-col gap-8">
              <div>
                <h3 className="mb-3 text-[10px] font-mono uppercase tracking-wider text-foreground/50">
                  {t("category")}{" "}
                  <span className="text-accent">{t("required")}</span>
                </h3>
                <CategoryPicker value={categoryId} onChange={setCategoryId} />
              </div>

              <div>
                <h3 className="mb-3 text-[10px] font-mono uppercase tracking-wider text-foreground/50">
                  {t("tags")}{" "}
                  <span className="text-foreground/40">{t("optional")}</span>
                </h3>
                <div
                  data-testid="publish-tags"
                  className="flex flex-wrap items-center gap-2 border border-foreground/20 p-3 focus-within:border-foreground"
                >
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 border border-foreground/20 px-2 py-1 font-mono text-xs"
                    >
                      {tag}
                      <button
                        type="button"
                        aria-label={t("removeTag", { tag })}
                        onClick={() => setTags(tags.filter((x) => x !== tag))}
                        className="cursor-pointer text-foreground/50 hover:text-foreground"
                      >
                        <X className="size-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={tagInput}
                    data-testid="publish-tag-input"
                    aria-label={t("tags")}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag(tagInput);
                      } else if (
                        e.key === "Backspace" &&
                        tagInput === "" &&
                        tags.length > 0
                      ) {
                        setTags(tags.slice(0, -1));
                      }
                    }}
                    placeholder={tags.length === 0 ? t("tagsPlaceholder") : ""}
                    className="min-w-[140px] flex-1 bg-transparent text-sm outline-none"
                  />
                </div>
                {suggestions.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-foreground/40">
                      {t("suggestions")}
                    </span>
                    {suggestions.map((tag) => (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => addTag(tag.name)}
                        className="cursor-pointer border border-foreground/15 px-2 py-1 font-mono text-[11px] text-foreground/60 transition-colors hover:border-foreground/60 hover:text-foreground"
                      >
                        #{tag.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {(organizations ?? []).length > 0 && (
                <div>
                  <h3 className="mb-3 text-[10px] font-mono uppercase tracking-wider text-foreground/50">
                    {t("publishAs")}
                  </h3>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {[
                      { id: null, name: t("personal") },
                      ...(organizations ?? []).map((o) => ({
                        id: o.id,
                        name: o.name,
                      })),
                    ].map((option) => (
                      <button
                        key={option.id ?? "personal"}
                        type="button"
                        aria-pressed={organizationId === option.id}
                        onClick={() => setOrganizationId(option.id)}
                        className={choice(organizationId === option.id)}
                      >
                        {option.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </StepSection>

          <StepSection step="when" index={2}>
            {published ? (
              <p className="text-sm text-foreground/60">
                {t("alreadyPublished")}
              </p>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  {(["now", "later"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={schedule === option}
                      onClick={() => setSchedule(option)}
                      className={choice(schedule === option)}
                    >
                      {t(option === "now" ? "scheduleNow" : "scheduleLater")}
                    </button>
                  ))}
                </div>
                {schedule === "later" && (
                  <div className="mt-3 flex flex-col gap-2">
                    <label className="flex flex-col gap-1 text-[10px] font-mono uppercase tracking-wider text-foreground/50">
                      {t("scheduleAt")}
                      <input
                        type="datetime-local"
                        value={scheduleAt}
                        onChange={(e) => setScheduleAt(e.target.value)}
                        className="w-fit border border-foreground/20 bg-transparent px-3 py-2 text-sm normal-case tracking-normal"
                      />
                    </label>
                    <p className="text-xs text-foreground/50">
                      {t("scheduleSoon")}
                    </p>
                  </div>
                )}
              </>
            )}
          </StepSection>

          <footer className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-foreground/10 bg-background/95 px-4 py-4 backdrop-blur-sm md:mx-0 md:px-0">
            <p className="text-xs text-foreground/60">
              {categoryId
                ? published
                  ? t("readyToUpdate")
                  : t("readyToPublish")
                : t("pickCategory")}
            </p>
            <div className="flex items-center gap-3">
              {error && (
                <p role="alert" className="text-xs text-red-500">
                  {error}
                </p>
              )}
              <Button
                type="button"
                data-testid="publish-confirm-button"
                onClick={() => void confirm()}
                disabled={!categoryId || busy || schedule === "later"}
              >
                {busy ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : published ? (
                  <Check className="size-4" />
                ) : (
                  <Send className="size-4" />
                )}
                {published ? t("saveChanges") : t("confirmPublish")}
              </Button>
            </div>
          </footer>
        </div>

        <aside className="hidden min-w-0 xl:block">
          <div className="sticky top-24">
            <FeedPreview doc={cardDoc} settings={cardSettings} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function StepSection({
  step,
  index,
  hint,
  children,
}: {
  step: Step;
  index: number;
  hint?: string;
  children: ReactNode;
}) {
  const t = useTranslations("publish");
  return (
    <section
      id={`step-${step}`}
      aria-labelledby={`step-${step}-title`}
      className="scroll-mt-24"
    >
      <header className="mb-5 flex items-baseline gap-3 border-b border-foreground/10 pb-3">
        <span className="font-mono text-2xl font-light text-foreground/30">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div>
          <h2 id={`step-${step}-title`} className="text-lg font-semibold">
            {t(`stepTitles.${step}`)}
          </h2>
          {hint && <p className="text-xs text-foreground/50">{hint}</p>}
        </div>
      </header>
      {children}
    </section>
  );
}
