"use client";

import { BookOpenText, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { ChamferButton } from "@/components/ui/chamfer-button";
import {
  useArchivedPages,
  useCreateExample,
} from "@/features/notebook/queries";
import { cn } from "@/lib/utils";
import { useLanguageStore } from "@/store/useLanguageStore";

const LABEL = "font-mono text-xs uppercase tracking-widest";

/** What a notebook without pages offers: a first page, or one that teaches the tool by using it. */
export function EmptyNotebook({
  adding,
  onAdd,
}: {
  adding: boolean;
  onAdd: () => void;
}) {
  const t = useTranslations("notebook.empty");
  const router = useRouter();
  const language = useLanguageStore((s) => s.language);
  const example = useCreateExample();
  const archived = useArchivedPages();
  const busy = adding || example.isPending;

  return (
    <>
      <h1 className="font-serif text-3xl">{t("title")}</h1>
      <p className="max-w-md text-sm text-muted-foreground">{t("body")}</p>
      <div className="flex flex-wrap gap-3">
        <ChamferButton
          type="button"
          disabled={busy}
          onClick={onAdd}
          className="bg-foreground font-mono text-xs uppercase tracking-wider text-background hover:bg-foreground/85"
        >
          <Plus className="size-4" />
          {t("action")}
        </ChamferButton>
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            example.mutate(language, {
              onSuccess: (id) => router.push(`/notebook/${id}`),
              onError: () => toast.error(t("exampleError")),
            })
          }
          className={cn(
            LABEL,
            "inline-flex items-center gap-2 border border-foreground px-4 py-2 tracking-wider hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground disabled:opacity-50",
          )}
        >
          <BookOpenText aria-hidden className="size-4" />
          {t(example.isPending ? "exampleBusy" : "example")}
        </button>
      </div>
      {!!archived.data?.length && (
        <Link
          href="/notebook/archived"
          className={cn(
            LABEL,
            "underline underline-offset-4 hover:no-underline",
          )}
        >
          {t("archived")}
        </Link>
      )}
    </>
  );
}
