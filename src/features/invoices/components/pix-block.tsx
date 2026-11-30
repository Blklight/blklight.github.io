"use client";

import { useTranslations } from "next-intl";
import { renderSVG } from "uqr";
import { buildPixPayload } from "../pix";

/** Static PIX QR + "copia e cola" for the open amount. Rendered as a data-URL image: no innerHTML. */
export function PixBlock({
  pixKey,
  name,
  city,
  amountCents,
  txid,
  label,
}: {
  pixKey: string;
  name: string;
  city: string;
  amountCents: number;
  txid: string;
  label: string;
}) {
  const t = useTranslations("invoices.doc");
  const payload = buildPixPayload({
    key: pixKey,
    name,
    city,
    amountCents,
    txid,
  });
  const svg = renderSVG(payload, { border: 1, ecc: "M" });

  return (
    <div className="flex items-start gap-4">
      {/* biome-ignore lint/performance/noImgElement: inline data URL, next/image adds nothing */}
      <img
        src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`}
        alt={t("pixQrAlt")}
        className="size-28 shrink-0 bg-white"
      />
      <div className="flex min-w-0 flex-col gap-1">
        <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <p className="text-xs text-muted-foreground">{t("pixHelp")}</p>
        <code className="break-all rounded-xs bg-foreground/5 p-2 font-mono text-[10px] leading-tight select-all">
          {payload}
        </code>
      </div>
    </div>
  );
}
