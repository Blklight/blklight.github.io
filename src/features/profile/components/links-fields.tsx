"use client";

import { Check, Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { UseFormReturn } from "react-hook-form";
import { NetworkIcon } from "@/components/profile/network-icon";
import {
  handlePrefix,
  NETWORK_GROUPS,
  NETWORKS,
  type Network,
} from "@/components/profile/social-links";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { useValidationMessage } from "@/i18n/use-validation-message";
import { cn } from "@/lib/utils";
import type { ProfileFormData } from "../schema";
import { EditBlock } from "./edit-block";

type Form = UseFormReturn<ProfileFormData>;

const MAIN = NETWORKS.filter((n) => !n.group);
const EXTRA = NETWORKS.filter((n) => n.group);

/** Links tab: the main networks always, the others added from a ruled table of chips. */
export function LinksFields({ form }: { form: Form }) {
  const t = useTranslations("profileEdit");
  const message = useValidationMessage();
  // Extra networks the owner already filled show from the start.
  const [shown, setShown] = useState<string[]>(() =>
    EXTRA.filter((n) => form.getValues(`links.${n.key}`)).map((n) => n.key),
  );
  const errors = form.formState.errors.links;

  const add = (key: string) => setShown((keys) => [...keys, key]);
  const remove = (key: string) => {
    form.setValue(`links.${key}`, "", { shouldDirty: true });
    setShown((keys) => keys.filter((k) => k !== key));
  };

  const row = (n: Network, removable: boolean) => {
    const prefix = handlePrefix(n);
    const error = errors?.[n.key];
    return (
      <div key={n.key}>
        <InputGroup className="h-10 rounded-xs">
          <InputGroupAddon className="h-full w-36 shrink-0 gap-2.5 border-r border-border pr-3">
            <NetworkIcon network={n.key} />
            <span className="truncate font-mono text-xs text-foreground">
              {n.label}
            </span>
          </InputGroupAddon>
          {prefix && (
            <InputGroupAddon className="pr-0 pl-3">
              <InputGroupText className="font-mono text-xs">
                {prefix}
              </InputGroupText>
            </InputGroupAddon>
          )}
          <InputGroupInput
            aria-label={n.label}
            aria-invalid={Boolean(error)}
            placeholder={prefix ? t("handlePlaceholder") : "https://"}
            className={cn("font-mono text-sm", prefix && "pl-0.5")}
            {...form.register(`links.${n.key}`)}
          />
          {removable && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                aria-label={t("removeNetwork", { network: n.label })}
                size="icon-xs"
                onClick={() => remove(n.key)}
              >
                <X />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
        {error && (
          <p role="alert" className="mt-1 text-xs text-destructive">
            {message(error.message)}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col">
      <EditBlock title={t("mainLinks")} lead={t("mainLinksLead")}>
        <div className="flex flex-col gap-2.5">
          {MAIN.map((n) => row(n, false))}
        </div>
      </EditBlock>
      <EditBlock title={t("otherLinks")} lead={t("otherLinksLead")}>
        {shown.length > 0 && (
          <div className="mb-6 flex flex-col gap-2.5">
            {EXTRA.filter((n) => shown.includes(n.key)).map((n) =>
              row(n, true),
            )}
          </div>
        )}
        <dl className="border border-foreground">
          {NETWORK_GROUPS.map((group) => (
            <div
              key={group}
              className="grid border-t border-foreground first:border-t-0 sm:grid-cols-[10rem_minmax(0,1fr)]"
            >
              <dt className="border-foreground bg-muted/60 px-3 py-2.5 font-mono text-xs uppercase tracking-wider text-muted-foreground sm:border-r">
                {t(`groups.${group}`)}
              </dt>
              <dd className="flex flex-wrap gap-2 p-2.5">
                {EXTRA.filter((n) => n.group === group).map((n) => {
                  const on = shown.includes(n.key);
                  return (
                    <button
                      key={n.key}
                      type="button"
                      aria-pressed={on}
                      onClick={() => (on ? remove(n.key) : add(n.key))}
                      className={cn(
                        "flex h-8 items-center gap-2 rounded-xs border px-2.5 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                        on
                          ? "border-foreground bg-foreground text-background"
                          : "border-border hover:border-foreground",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-5 place-items-center rounded-xs",
                          on && "bg-background",
                        )}
                      >
                        <NetworkIcon network={n.key} />
                      </span>
                      {n.label}
                      {on ? (
                        <Check className="size-3.5" aria-hidden />
                      ) : (
                        <Plus
                          className="size-3.5 text-muted-foreground"
                          aria-hidden
                        />
                      )}
                    </button>
                  );
                })}
              </dd>
            </div>
          ))}
        </dl>
      </EditBlock>
    </div>
  );
}
