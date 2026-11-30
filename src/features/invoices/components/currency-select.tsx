"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COMMON_CURRENCIES, currencyName } from "../currency";

const OTHER = "__other__";

/**
 * Common currencies plus "Outra…", which reveals an ISO code input. A code
 * already in use that is not in the list shows up as its own option.
 */
export function CurrencySelect({
  id,
  value,
  onChange,
  invalid,
}: {
  id: string;
  value: string;
  onChange: (code: string) => void;
  invalid?: boolean;
}) {
  const t = useTranslations("invoices.currency");
  const locale = useLocale();
  const known = (COMMON_CURRENCIES as readonly string[]).includes(value);
  const [typing, setTyping] = useState(false);
  const codes =
    known || !value ? [...COMMON_CURRENCIES] : [value, ...COMMON_CURRENCIES];
  const label = (c: string) => `${c} · ${currencyName(c, locale)}`;
  const items = {
    ...Object.fromEntries(codes.map((c) => [c, label(c)])),
    [OTHER]: t("other"),
  };

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Select
        items={items}
        value={typing ? OTHER : value}
        onValueChange={(v) => {
          if (v === OTHER) return setTyping(true);
          setTyping(false);
          if (v) onChange(v);
        }}
      >
        <SelectTrigger
          id={id}
          aria-invalid={invalid}
          className="w-full min-w-0"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {codes.map((c) => (
            <SelectItem key={c} value={c}>
              {label(c)}
            </SelectItem>
          ))}
          <SelectItem value={OTHER}>{t("other")}</SelectItem>
        </SelectContent>
      </Select>
      {typing && (
        <Input
          aria-label={t("isoCode")}
          placeholder={t("isoPlaceholder")}
          maxLength={3}
          autoFocus
          className="font-mono uppercase"
          onChange={(e) => onChange(e.target.value.toUpperCase())}
        />
      )}
    </div>
  );
}
