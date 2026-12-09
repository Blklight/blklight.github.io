import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getSeal } from "@/features/contracts/public-api.server";
import type { PublicSeal } from "@/features/contracts/types";
import { cn } from "@/lib/utils";

interface Props {
  searchParams: Promise<{ code?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("contracts.verify");
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

/** Anyone with a seal code checks who signed a contract and that the record is untouched. */
export default async function VerifyPage({ searchParams }: Props) {
  const t = await getTranslations("contracts.verify");
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-12">
      <header className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          {t("eyebrow")}
        </p>
        <h1 className="font-mono text-3xl font-bold uppercase">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("intro")}</p>
      </header>
      <Suspense>
        <Result searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Result({ searchParams }: Props) {
  const t = await getTranslations("contracts.verify");
  const code = (await searchParams).code?.trim() ?? "";
  const seal = code ? await getSeal(code) : null;
  return (
    <>
      <form action="/verificar" className="flex flex-wrap items-end gap-2">
        <label
          htmlFor="seal-code"
          className="flex min-w-64 flex-1 flex-col gap-1 text-sm"
        >
          {t("code")}
          <Input
            id="seal-code"
            name="code"
            defaultValue={code}
            placeholder="BLK-XXXX-XXXX-XXXX"
            autoComplete="off"
            spellCheck={false}
            className="font-mono uppercase"
            required
          />
        </label>
        <Button type="submit">{t("submit")}</Button>
      </form>
      {code && !seal && (
        <output className="block text-sm">{t("notFound")}</output>
      )}
      {seal && <SealView seal={seal} />}
    </>
  );
}

async function SealView({ seal }: { seal: PublicSeal }) {
  const t = await getTranslations("contracts.verify");
  const tRoles = await getTranslations("contracts.fields.roles");
  const format = await getFormatter();
  const date = (iso: string) =>
    format.dateTime(new Date(iso), { dateStyle: "long", timeStyle: "short" });
  const { record } = seal;
  const row = "grid gap-1 sm:grid-cols-[12rem_1fr]";
  const label =
    "font-mono text-xs uppercase tracking-wider text-muted-foreground";

  return (
    <section
      aria-label={record.code}
      className="flex flex-col gap-4 border border-current/30 bg-card p-6 text-sm"
    >
      <output
        className={cn(
          "block border-l-4 pl-3 font-medium",
          seal.valid
            ? "border-emerald-600"
            : "border-destructive text-destructive",
        )}
      >
        {t(seal.valid ? "valid" : "invalid")}
      </output>
      <p className="font-mono text-lg">{record.code}</p>
      <div className={row}>
        <span className={label}>{t("contract")}</span>
        <span>
          {record.contract.title}
          <br />
          {t("version", {
            version: record.contract.version,
            date: date(record.contract.sentAt),
          })}
        </span>
      </div>
      <div className={row}>
        <span className={label}>{t("author")}</span>
        <span>
          {record.organization ? `${record.organization} · ` : ""}
          {record.author}
        </span>
      </div>
      <div className={row}>
        <span className={label}>{t("hash")}</span>
        <span className="break-all font-mono text-xs">
          {record.contract.hash}
        </span>
      </div>
      <div className={row}>
        <span className={label}>
          {t(record.kind === "platform" ? "kindPlatform" : "kindExternal")}
        </span>
        {record.external ? (
          <span>
            {record.external.fileName} ·{" "}
            {t(record.external.digitallySigned ? "digital" : "noDigital")}
            <br />
            <span className="break-all font-mono text-xs">
              {t("fileHash")}: {record.external.sha256}
            </span>
          </span>
        ) : (
          <ul className="flex flex-col gap-1">
            {record.signers.map((s) => (
              <li key={`${s.role}-${s.at}`}>
                {t("signer", {
                  name: s.name,
                  document: s.document,
                  role: tRoles(s.role),
                  date: date(s.at),
                })}
                {s.emailVerified &&
                  ` · ${t("emailVerified", { email: s.emailVerified })}`}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className={row}>
        <span className={label}>{t("timestamp")}</span>
        {seal.timestamp ? (
          <span className="flex flex-col gap-1">
            {t("timestampLine", {
              date: date(seal.timestamp.at),
              tsa: new URL(seal.timestamp.tsa).host,
            })}
            <a
              href={`data:application/timestamp-reply;base64,${seal.timestamp.token}`}
              download={`${record.code}.tsr`}
              className="w-fit underline underline-offset-4"
            >
              {t("timestampDownload")}
            </a>
            <span className="text-xs text-muted-foreground">
              {t("timestampHelp")}
            </span>
          </span>
        ) : (
          <span>{t("timestampPending")}</span>
        )}
      </div>
      <p className="font-mono text-xs text-muted-foreground">
        {t("sealedAt", { date: date(record.sealedAt) })} ·{" "}
        {t("key", { key: seal.keyId })}
      </p>
    </section>
  );
}
