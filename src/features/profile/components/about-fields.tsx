"use client";

import { useTranslations } from "next-intl";
import type { UseFormReturn } from "react-hook-form";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Textarea } from "@/components/ui/textarea";
import { useValidationMessage } from "@/i18n/use-validation-message";
import type { ProfileFormData } from "../schema";
import { EditBlock, EditLabel } from "./edit-block";

type Form = UseFormReturn<ProfileFormData>;

function Count({
  form,
  name,
  max,
}: {
  form: Form;
  name: "bio" | "bioPrivate";
  max: number;
}) {
  const length = form.watch(name).length;
  return (
    <span className="font-mono text-xs tabular-nums text-muted-foreground">
      {length}/{max}
    </span>
  );
}

/** Sobre tab: name and @username, then the public bio and the one for followers. */
export function AboutFields({ form }: { form: Form }) {
  const t = useTranslations("account");
  const tp = useTranslations("profileEdit");
  const message = useValidationMessage();
  const { errors } = form.formState;
  const error = (name: Exclude<keyof ProfileFormData, "links">) => {
    const e = errors[name];
    return (
      e && (
        <p role="alert" className="mt-1.5 text-xs text-destructive">
          {message(e.message, name)}
        </p>
      )
    );
  };

  return (
    <div className="flex flex-col">
      <EditBlock title={tp("identity")} lead={tp("identityLead")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <EditLabel htmlFor="profile-displayName">
              {t("displayName")}
            </EditLabel>
            <Input id="profile-displayName" {...form.register("displayName")} />
            {error("displayName")}
          </div>
          <div>
            <EditLabel htmlFor="profile-username">{t("username")}</EditLabel>
            <InputGroup className="rounded-xs">
              <InputGroupAddon>
                <InputGroupText>@</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                id="profile-username"
                aria-invalid={Boolean(errors.username)}
                {...form.register("username")}
              />
            </InputGroup>
            {errors.username ? (
              error("username")
            ) : (
              <p className="mt-1.5 text-xs text-muted-foreground">
                {t("usernameHint")}
              </p>
            )}
          </div>
        </div>
      </EditBlock>
      <EditBlock title={tp("about")} lead={tp("aboutLead")}>
        <div className="flex flex-col gap-6">
          <div>
            <div className="flex items-baseline justify-between">
              <EditLabel htmlFor="profile-bio">{t("bio")}</EditLabel>
              <Count form={form} name="bio" max={300} />
            </div>
            <Textarea id="profile-bio" rows={4} {...form.register("bio")} />
            {errors.bio ? (
              error("bio")
            ) : (
              <p className="mt-1.5 text-xs text-muted-foreground">
                {tp("bioPublic")}
              </p>
            )}
          </div>
          <div>
            <div className="flex items-baseline justify-between">
              <EditLabel htmlFor="profile-bioPrivate">
                {t("bioPrivate")}
              </EditLabel>
              <Count form={form} name="bioPrivate" max={150} />
            </div>
            <Textarea
              id="profile-bioPrivate"
              rows={3}
              {...form.register("bioPrivate")}
            />
            {errors.bioPrivate ? (
              error("bioPrivate")
            ) : (
              <p className="mt-1.5 text-xs text-muted-foreground">
                {t("bioPrivateHint")}
              </p>
            )}
          </div>
        </div>
      </EditBlock>
    </div>
  );
}
