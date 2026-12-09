import { headers } from "next/headers";
import { getFormatter, getTranslations } from "next-intl/server";
import QRCode from "qrcode";
import { cn } from "@/lib/utils";
import type { PublicSeal } from "../types";

async function verifyUrl(code: string) {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "blklight.dev";
  const proto =
    h.get("x-forwarded-proto") ??
    (host.startsWith("localhost") ? "http" : "https");
  return {
    url: `${proto}://${host}/verificar?code=${encodeURIComponent(code)}`,
    label: `${host}/verificar`,
  };
}

const Corners = () =>
  (["tl", "tr", "br", "bl"] as const).map((pos) => (
    <span
      key={pos}
      aria-hidden
      className={cn(
        "absolute size-5 border-current opacity-40",
        pos === "tl" && "top-0 left-0 border-t-2 border-l-2",
        pos === "tr" && "top-0 right-0 border-t-2 border-r-2",
        pos === "br" && "right-0 bottom-0 border-r-2 border-b-2",
        pos === "bl" && "bottom-0 left-0 border-b-2 border-l-2",
      )}
    />
  ));

/**
 * The platform seal at the end of a signed copy, and a print-only audit sheet
 * after it. The QR opens /verificar with the code.
 */
export async function ContractSeal({ seal }: { seal: PublicSeal }) {
  const t = await getTranslations("contracts.seal");
  const tRoles = await getTranslations("contracts.fields.roles");
  const tVerify = await getTranslations("contracts.verify");
  const format = await getFormatter();
  const date = (iso: string) =>
    format.dateTime(new Date(iso), { dateStyle: "long", timeStyle: "short" });
  const { record } = seal;
  const { url, label } = await verifyUrl(record.code);
  const qr = await QRCode.toString(url, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: "#000000ff", light: "#00000000" },
  });
  const qrImg = (size: string) => (
    <div
      role="img"
      aria-label={t("qr")}
      className={cn(
        "shrink-0 bg-white p-1.5 text-black [&_svg]:size-full",
        size,
      )}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: SVG generated here by qrcode from our own URL.
      dangerouslySetInnerHTML={{ __html: qr }}
    />
  );
  const signers = record.external
    ? []
    : record.signers.map((s) => ({
        key: `${s.role}-${s.at}`,
        text:
          t("signer", {
            name: s.name,
            document: s.document,
            role: tRoles(s.role),
            date: date(s.at),
          }) +
          (s.emailVerified
            ? ` · ${tVerify("emailVerified", { email: s.emailVerified })}`
            : ""),
      }));

  return (
    <>
      <section
        aria-label={t("title")}
        className="not-prose relative mt-10 break-inside-avoid font-mono"
      >
        <div className="background-texture relative flex flex-col gap-4 bg-muted-foreground/10 p-5 sm:flex-row sm:items-center">
          <Corners />
          {qrImg("size-28")}
          <div className="flex min-w-0 flex-col gap-1 text-xs">
            <span className="text-[10px] uppercase tracking-widest opacity-60">
              {t("title")}
            </span>
            <span className="text-base font-bold tracking-wide">
              {record.code}
            </span>
            <span>{t("sealedAt", { date: date(record.sealedAt) })}</span>
            <span>
              {t(record.kind === "platform" ? "kindPlatform" : "kindExternal", {
                count: record.signers.length,
              })}
            </span>
            <span className="mt-1 opacity-70">
              {t.rich("check", {
                link: (chunks) => (
                  <a href={url} className="underline underline-offset-4">
                    {chunks}
                  </a>
                ),
                site: label,
              })}
            </span>
          </div>
        </div>
        <div className="mt-0.5 flex items-center">
          <span aria-hidden className="h-px w-full bg-current opacity-40" />
          <span className="text-nowrap text-sm uppercase opacity-60">
            [{t("footer")}]
          </span>
        </div>
      </section>

      <section
        aria-label={t("audit")}
        className="not-prose hidden break-before-page font-mono text-xs print:block"
      >
        <h2 className="mb-1 text-lg font-bold uppercase">{t("audit")}</h2>
        <p className="mb-6 opacity-70">{t("auditIntro")}</p>
        <dl className="grid grid-cols-[11rem_1fr] gap-x-4 gap-y-2">
          <dt className="uppercase opacity-60">{t("contract")}</dt>
          <dd>{record.contract.title}</dd>
          <dt className="uppercase opacity-60">{t("version")}</dt>
          <dd>
            {t("versionLine", {
              version: record.contract.version,
              date: date(record.contract.sentAt),
            })}
          </dd>
          <dt className="uppercase opacity-60">{t("author")}</dt>
          <dd>
            {record.organization ? `${record.organization} · ` : ""}
            {record.author}
          </dd>
          <dt className="uppercase opacity-60">{t("hash")}</dt>
          <dd className="break-all">{record.contract.hash}</dd>
          <dt className="uppercase opacity-60">{t("signers")}</dt>
          <dd>
            {record.external ? (
              <>
                {t("externalLine", { file: record.external.fileName })}
                <br />
                <span className="break-all">
                  SHA-256 {record.external.sha256}
                </span>
              </>
            ) : (
              <ul className="flex flex-col gap-1">
                {signers.map((s) => (
                  <li key={s.key}>{s.text}</li>
                ))}
              </ul>
            )}
          </dd>
          <dt className="uppercase opacity-60">{t("code")}</dt>
          <dd className="font-bold">{record.code}</dd>
          <dt className="uppercase opacity-60">{t("sealedAtLabel")}</dt>
          <dd>{date(record.sealedAt)}</dd>
          <dt className="uppercase opacity-60">{t("timestamp")}</dt>
          <dd>
            {seal.timestamp
              ? t("timestampLine", {
                  date: date(seal.timestamp.at),
                  tsa: new URL(seal.timestamp.tsa).host,
                })
              : t("timestampPending")}
          </dd>
          <dt className="uppercase opacity-60">{t("key")}</dt>
          <dd>Ed25519 · {seal.keyId}</dd>
        </dl>
        <div className="mt-8 flex items-center gap-6 border-t border-current/30 pt-6">
          {qrImg("size-36")}
          <p className="leading-relaxed">{t("auditCheck", { url })}</p>
        </div>
      </section>
    </>
  );
}
