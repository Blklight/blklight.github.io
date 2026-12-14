"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/** Live checklist of the password rules (same as passwordSchema). */
export function PasswordRules({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const t = useTranslations("register");
  const rules = [
    { id: "length", label: t("ruleLength"), met: value.length >= 8 },
    { id: "uppercase", label: t("ruleUppercase"), met: /[A-Z]/.test(value) },
    { id: "number", label: t("ruleNumber"), met: /[0-9]/.test(value) },
    { id: "special", label: t("ruleSymbol"), met: /[!@#$%^&*]/.test(value) },
  ];

  return (
    <ul
      aria-label={t("rules")}
      className={cn("grid grid-cols-2 gap-x-4 gap-y-1 text-xs", className)}
    >
      {rules.map((rule) => (
        <li
          key={rule.id}
          className={cn(
            "flex items-center gap-1.5 transition-colors",
            rule.met ? "text-foreground" : "text-muted-foreground",
          )}
        >
          <span
            className={cn(
              "flex size-3.5 shrink-0 items-center justify-center rounded-full",
              rule.met
                ? "bg-primary text-primary-foreground"
                : "bg-muted-foreground/20 text-transparent",
            )}
          >
            <Check className="size-2.5 stroke-[3]" />
          </span>
          <span>{rule.label}</span>
          <span className="sr-only">
            {rule.met ? t("ruleMet") : t("rulePending")}
          </span>
        </li>
      ))}
    </ul>
  );
}
