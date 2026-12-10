"use client";

import { ArrowLeft, ArrowRight, Check, Loader2, Send, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  type CardSettings,
  hasOwnLook,
  PublishCardSection,
  withCard,
} from "@/components/escrever/publish-card";
import { useCurrentAuthorContext } from "@/components/escrever/use-current-author-context";
import { typeKey, typeTheme } from "@/components/feed/cards/card-theme";
import { CornerBrackets } from "@/components/onboarding/corner-brackets";
import { Button } from "@/components/ui/button";
import { ChamferButton } from "@/components/ui/chamfer-button";
import {
  useCategories,
  useMyDocument,
  usePopularTags,
  usePublishDocument,
  useSaveDocument,
} from "@/features/documents/queries";
import { feedCardType } from "@/features/documents/to-bento-item";
import { useCategoryName } from "@/features/documents/use-category-name";
import { useMyOrganizations } from "@/features/organizations/queries";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { DocumentCard, MyDocumentDetail } from "@/types/api.types";
import { CategoryPicker } from "./category-picker";
import { FeedPreview } from "./feed-preview";

const MAX_TAGS = 5;
const STEPS = ["card", "classify", "when", "review"] as const;
type Step = (typeof STEPS)[number];

const LOOKS = ["folha", "mesa", "fluxo"] as const;
type Look = (typeof LOOKS)[number];

const LOOK_STYLE: Record<
  Look,
  Record<
    | "root"
    | "header"
    | "nav"
    | "navList"
    | "navItem"
    | "navActive"
    | "navIdle"
    | "navNumber"
    | "body"
    | "footer"
    | "aside",
    string
  >
> = {
  // Ink plates: inverted grained chrome like the editor bar, each step a pressed panel.
  folha: {
    root: "bg-background",
    header:
      "bg-foreground text-background letterhead-grain-noise letterhead-grain-overlay",
    nav: "border-r-2 border-foreground p-4 pr-5",
    navList: "flex flex-col gap-3",
    navItem: "gap-3 border px-3 py-3",
    navActive:
      "shadow-pop-bl-static border-foreground bg-light [--shadow-pop-color:var(--foreground)] dark:bg-dark book:bg-sepia",
    navIdle: "border-foreground/20 hover:border-foreground",
    navNumber: "font-mono text-xs opacity-60",
    body: "px-4 py-8 md:px-10",
    footer: "border-t-2 border-foreground bg-background",
    aside: "border-l-2 border-foreground",
  },
  // Light table: paper with grain, a ruled index with pixel numerals, the card on a cutting mat.
  mesa: {
    root: "bg-light background-texture dark:bg-dark book:bg-sepia",
    header: "border-b-2 border-foreground",
    nav: "border-r-2 border-foreground",
    navList:
      "flex flex-col divide-y divide-foreground border-b border-foreground",
    navItem: "items-center gap-4 py-4 pr-4 pl-5",
    navActive: "bg-background",
    navIdle: "hover:bg-background/60",
    navNumber: "font-pixel text-3xl leading-none",
    body: "px-4 py-8 md:px-10",
    footer: "border-t-2 border-foreground bg-light dark:bg-dark book:bg-sepia",
    aside:
      "border-l-2 border-foreground bg-background bg-[linear-gradient(to_right,color-mix(in_oklab,var(--foreground)_9%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--foreground)_9%,transparent)_1px,transparent_1px)] bg-size-[24px_24px]",
  },
  // Onboarding kin: progress bar on top, one column of work, the card on its type's ink.
  fluxo: {
    root: "bg-background",
    header: "border-b border-foreground/15",
    nav: "",
    navList: "",
    navItem: "",
    navActive: "",
    navIdle: "",
    navNumber: "",
    body: "px-4 py-8 md:px-10 lg:px-16",
    footer: "border-t border-foreground/15 bg-background/90 backdrop-blur-sm",
    aside: "",
  },
};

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
  const [step, setStep] = useState<Step>("card");
  const lookParam = useSearchParams().get("look");
  const look: Look = LOOKS.includes(lookParam as Look)
    ? (lookParam as Look)
    : "folha";
  const { data: allCategories } = useCategories();
  const category = allCategories?.find((c) => c.id === categoryId) ?? null;
  const categoryName = useCategoryName();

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
      category: category
        ? { id: category.id, name: category.name, slug: category.slug }
        : null,
      tags: tags.map((name) => ({ id: name, name, slug: name })),
      organization: null,
      style: {
        typography: document.style.typography,
        paperStyle: document.style.paperStyle,
        paperTexture: document.style.paperTexture,
        coverSettings: document.style.coverSettings,
      },
    }),
    [document, author, category, tags],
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

  const index = STEPS.indexOf(step);
  const model = t(
    `cardModels.${feedCardType(withCard(cardDoc, cardSettings))}`,
  );
  const when = published
    ? t("alreadyPublishedShort")
    : t(schedule === "now" ? "scheduleNow" : "scheduleLater");
  const summary: Record<Step, string> = {
    card: model,
    classify: category ? categoryName(category) : t("required"),
    when,
    review: categoryId ? t("reviewReady") : t("pickCategory"),
  };
  const organizationName = organizationId
    ? (organizations?.find((o) => o.id === organizationId)?.name ??
      document.organization?.name ??
      "")
    : t("personal");

  const preview = <FeedPreview doc={cardDoc} settings={cardSettings} />;
  const ink = typeTheme(document.typeName);
  const L = LOOK_STYLE[look];
  const goTo = (target: Step | undefined) => target && setStep(target);

  const stepBody = (
    <>
      {step === "card" && (
        <PublishCardSection
          doc={cardDoc}
          settings={cardSettings}
          onChange={setCardSettings}
        />
      )}

      {step === "classify" && (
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
      )}

      {step === "when" && (
        <div>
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
        </div>
      )}

      {step === "review" && (
        <dl className="divide-y divide-foreground/10 border-y border-foreground/10">
          {(
            [
              ["card", t("cardModel"), model],
              [
                "card",
                t("cardLook"),
                hasOwnLook(cardSettings)
                  ? t("lookOwnHint")
                  : t("reviewLookCover"),
              ],
              [
                "classify",
                t("category"),
                category ? categoryName(category) : t("pickCategory"),
              ],
              [
                "classify",
                t("tags"),
                tags.length ? tags.map((x) => `#${x}`).join(" ") : "—",
              ],
              ["classify", t("publishAs"), organizationName],
              ["when", t("stepTitles.when"), when],
            ] as const
          ).map(([target, label, value]) => (
            <div
              key={label}
              className="grid grid-cols-[10rem_minmax(0,1fr)_auto] items-baseline gap-4 py-3"
            >
              <dt className="font-mono text-[10px] uppercase tracking-wider text-foreground/50">
                {label}
              </dt>
              <dd
                className={cn(
                  "text-sm",
                  label === t("category") && !category && "text-red-500",
                )}
              >
                {value}
              </dd>
              <dd>
                <button
                  type="button"
                  onClick={() => setStep(target)}
                  className="cursor-pointer text-xs underline underline-offset-4 text-foreground/60 hover:text-foreground"
                >
                  {t("edit")}
                </button>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );

  const progress = (
    <ol
      className="grid gap-1.5"
      style={{ gridTemplateColumns: `repeat(${STEPS.length}, minmax(0, 1fr))` }}
    >
      {STEPS.map((id, i) => (
        <li key={id} aria-current={step === id ? "step" : undefined}>
          <button
            type="button"
            onClick={() => setStep(id)}
            className="group flex w-full cursor-pointer flex-col gap-2 text-left"
          >
            <span
              className={cn(
                "block h-1 transition-colors duration-500",
                i <= index ? "bg-foreground" : "bg-foreground/15",
              )}
            />
            <span
              className={cn(
                "font-mono text-xs uppercase tracking-wider",
                step === id
                  ? "text-foreground"
                  : "text-foreground/60 group-hover:text-foreground",
              )}
            >
              <span className="hidden md:inline">{t(`stepTitles.${id}`)}</span>
              <span className="md:hidden">
                {String(i + 1).padStart(2, "0")}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );

  return (
    <div className={cn("flex h-[calc(100dvh-4.125rem)] flex-col", L.root)}>
      <header
        className={cn(
          "relative flex shrink-0 items-center gap-4 px-4 py-3 md:px-6",
          L.header,
        )}
      >
        <Link
          href={`/edit/${document.id}`}
          className="relative z-1 inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider opacity-70 hover:opacity-100"
        >
          <ArrowLeft aria-hidden className="size-4" />
          <span className="hidden sm:inline">{t("back")}</span>
        </Link>
        <h1 className="relative z-1 min-w-0 flex-1 truncate text-sm font-semibold">
          {t("title")}
          <span className="opacity-60"> · {document.title}</span>
        </h1>
        {lookParam && (
          <fieldset className="relative z-1 hidden shrink-0 gap-1 border border-current/40 p-0.5 md:flex">
            <legend className="sr-only">{t("lookSwitch")}</legend>
            {LOOKS.map((id) => (
              <Link
                key={id}
                href={`?look=${id}`}
                replace
                scroll={false}
                aria-current={look === id ? "page" : undefined}
                className={cn(
                  "px-2 py-0.5 font-mono text-xs uppercase tracking-wider",
                  look === id ? "bg-current/15" : "hover:bg-current/10",
                )}
              >
                {t(`looks.${id}`)}
              </Link>
            ))}
          </fieldset>
        )}
        <span
          className={cn(
            "relative z-1 shrink-0 border px-2 py-0.5 font-mono text-xs uppercase tracking-wider",
            published ? "border-current/30" : "border-dashed border-current/60",
          )}
        >
          {tk(`${typeKey(document.typeName)}.label`)} ·{" "}
          {published ? tStatus("published") : t("draftNotPublished")}
        </span>
      </header>

      {look === "fluxo" && (
        <div className="shrink-0 border-b border-foreground/15 px-4 pt-4 pb-3 md:px-8">
          {progress}
        </div>
      )}

      <div
        className={cn(
          "grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)]",
          look === "fluxo"
            ? "xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
            : "lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[16rem_minmax(0,1fr)_minmax(0,1fr)]",
        )}
      >
        {look !== "fluxo" && (
          <nav
            aria-label={t("steps")}
            className={cn("relative hidden overflow-y-auto lg:block", L.nav)}
          >
            <ol className={L.navList}>
              {STEPS.map((id, i) => (
                <li key={id}>
                  <button
                    type="button"
                    aria-current={step === id ? "step" : undefined}
                    onClick={() => setStep(id)}
                    className={cn(
                      "group relative flex w-full cursor-pointer text-left transition-colors",
                      L.navItem,
                      step === id ? L.navActive : L.navIdle,
                    )}
                  >
                    <span className={L.navNumber}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-sm font-semibold">
                        {t(`stepTitles.${id}`)}
                      </span>
                      <span className="truncate text-xs opacity-70">
                        {summary[id]}
                      </span>
                    </span>
                    {look === "mesa" && step === id && (
                      <span
                        aria-hidden
                        className={cn(
                          "absolute inset-y-0 left-0 w-1.5",
                          ink.solid,
                        )}
                      />
                    )}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="flex min-h-0 flex-col">
          <div
            className={cn("relative min-h-0 flex-1 overflow-y-auto", L.body)}
          >
            {look !== "fluxo" && (
              <p className="mb-4 font-mono text-xs uppercase tracking-wider text-foreground/60 lg:hidden">
                {t("stepOf", { current: index + 1, total: STEPS.length })}
              </p>
            )}
            <div
              key={step}
              className="animate-in fade-in slide-in-from-right-4 duration-300 motion-reduce:slide-in-from-right-0"
            >
              {look === "folha" ? (
                <section className="shadow-pop-bl-static relative mt-3 mr-2 border border-foreground bg-light px-4 pt-8 pb-5 [--shadow-pop-color:var(--foreground)] background-texture dark:bg-dark book:bg-sepia md:px-6">
                  <h2 className="absolute top-0 left-4 z-10 flex -translate-y-1/2 items-center gap-2 rounded-xs bg-foreground px-2 py-1 font-mono text-xs leading-none uppercase tracking-wider text-background">
                    <span className="opacity-60">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {t(`stepTitles.${step}`)}
                  </h2>
                  <p className="mb-6 text-sm text-foreground/70">
                    {t(`stepHints.${step}`)}
                  </p>
                  {stepBody}
                </section>
              ) : (
                <>
                  <StepHeader step={step} index={index} look={look} />
                  {stepBody}
                </>
              )}
            </div>
            <div className="mt-10 xl:hidden">{preview}</div>
          </div>

          <footer
            className={cn(
              "flex shrink-0 flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8",
              L.footer,
            )}
          >
            <Button
              type="button"
              variant="ghost"
              onClick={() => goTo(STEPS[index - 1])}
              disabled={index === 0}
              className="-ml-3 font-mono text-xs uppercase tracking-wider"
            >
              {t("previous")}
            </Button>
            <div className="flex items-center gap-4">
              {error && (
                <p role="alert" className="text-xs text-red-600">
                  {error}
                </p>
              )}
              {step === "review" ? (
                <ChamferButton
                  type="button"
                  size="lg"
                  data-testid="publish-confirm-button"
                  onClick={() => void confirm()}
                  disabled={!categoryId || busy || schedule === "later"}
                  className="font-mono text-xs uppercase tracking-wider"
                >
                  {busy ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : published ? (
                    <Check className="size-4" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  {published ? t("saveChanges") : t("confirmPublish")}
                </ChamferButton>
              ) : (
                <ChamferButton
                  type="button"
                  size="lg"
                  onClick={() => goTo(STEPS[index + 1])}
                  className="font-mono text-xs uppercase tracking-wider"
                >
                  {t("next")}
                  <ArrowRight className="size-4" />
                </ChamferButton>
              )}
            </div>
          </footer>
        </div>

        <aside
          className={cn("relative hidden overflow-y-auto xl:block", L.aside)}
        >
          {look === "folha" && (
            <div className={cn("min-h-full p-6 background-texture", ink.wash)}>
              {preview}
            </div>
          )}
          {look === "mesa" && (
            <div className="relative m-6 p-6">
              <CornerBrackets size="size-4" className="text-foreground" />
              {preview}
            </div>
          )}
          {look === "fluxo" && (
            <div className={cn("min-h-full p-6 background-texture", ink.solid)}>
              <div className="border border-foreground bg-background p-5 text-foreground">
                {preview}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function StepHeader({
  step,
  index,
  look,
}: {
  step: Step;
  index: number;
  look: Look;
}) {
  const t = useTranslations("publish");
  if (look === "mesa")
    return (
      <header className="mb-8 flex items-end gap-5 border-b-2 border-foreground pb-4">
        <span className="font-pixel text-7xl leading-[0.8]">
          {String(index + 1).padStart(2, "0")}
        </span>
        <div className="min-w-0">
          <h2 className="text-balance text-3xl font-bold uppercase leading-[0.95] tracking-tight md:text-4xl">
            {t(`stepTitles.${step}`)}
          </h2>
          <p className="mt-2 text-sm text-foreground/70">
            {t(`stepHints.${step}`)}
          </p>
        </div>
      </header>
    );
  return (
    <header className="mb-8">
      <h2 className="text-balance text-2xl font-bold tracking-tight md:text-3xl">
        {t(`stepTitles.${step}`)}
      </h2>
      <p className="mt-2 max-w-prose text-sm text-foreground/70">
        {t(`stepHints.${step}`)}
      </p>
    </header>
  );
}
