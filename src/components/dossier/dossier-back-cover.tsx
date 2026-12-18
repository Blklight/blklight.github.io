import Image from "next/image";
import { useTranslations } from "next-intl";

/** The folder's back: what the trail teaches, its tabs, and who put it together. */
export function DossierBackCover({
  description,
  tabs,
  author,
  code,
}: {
  description: string;
  tabs: { id: string; title: string; color: string | null; count: number }[];
  author: string;
  code: string;
}) {
  const t = useTranslations("trail");
  return (
    <div className="dossier-board flex h-full flex-col gap-10 p-14">
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em] opacity-70">
        {t("archive")}
      </p>
      {description && (
        <p className="line-clamp-[9] whitespace-pre-line break-words text-2xl leading-snug">
          {description}
        </p>
      )}
      <ul className="min-h-0 flex-1 overflow-hidden font-mono text-base uppercase">
        {tabs.map((tab, i) => (
          <li
            key={tab.id}
            className="flex items-center gap-4 border-b border-current/25 py-3"
          >
            <span
              className="size-4 shrink-0 bg-current/40"
              style={{ background: tab.color ?? undefined }}
            />
            <span className="opacity-60">{String(i + 1).padStart(2, "0")}</span>
            <span className="min-w-0 flex-1 truncate">{tab.title}</span>
            <span className="opacity-60">{tab.count}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-end justify-between gap-6 font-mono text-sm uppercase tracking-[0.15em]">
        <div className="min-w-0">
          <p className="truncate">{author}</p>
          <p className="opacity-60">{code}</p>
        </div>
        <Image src="/blklight-light.svg" alt="" width={44} height={44} />
      </div>
    </div>
  );
}
