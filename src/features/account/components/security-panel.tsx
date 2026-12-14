"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { LogOut } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { type FieldError as RhfFieldError, useForm } from "react-hook-form";
import { toast } from "sonner";
import { PasswordRules } from "@/components/forms/password-rules";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useValidationMessage } from "@/i18n/use-validation-message";
import { logout } from "@/lib/session";
import type { LoginMethods, OAuthProvider } from "@/types/api.types";
import { changePassword, startProviderLink, unlinkProvider } from "../api";
import { accountKeys, useLoginMethods } from "../queries";
import { type PasswordFormData, passwordFormSchema } from "../schema";
import {
  AccountHeading,
  SettingsSection,
  SettingsSheet,
} from "./account-shell";
import { DeleteAccount } from "./delete-account";

const PROVIDERS: Array<{ id: OAuthProvider; label: string }> = [
  { id: "github", label: "GitHub" },
  { id: "google", label: "Google" },
];

export function SecurityPanel() {
  const t = useTranslations("account");
  const router = useRouter();
  const { data: methods } = useLoginMethods();
  useLinkResult();

  return (
    <>
      <AccountHeading title={t("securityTitle")} lead={t("securityLead")} />
      <SettingsSheet label={t("securityTitle")}>
        <SettingsSection
          title={
            methods?.hasPassword === false ? t("setPassword") : t("password")
          }
          lead={
            methods?.hasPassword === false
              ? t("setPasswordLead")
              : t("passwordLead")
          }
        >
          {methods ? (
            <PasswordForm hasPassword={methods.hasPassword} />
          ) : (
            <p className="text-sm text-muted-foreground">{t("loading")}</p>
          )}
        </SettingsSection>
        <SettingsSection title={t("logins")} lead={t("loginsLead")}>
          {methods && <Providers methods={methods} />}
        </SettingsSection>
        <SettingsSection title={t("session")} lead={t("sessionLead")}>
          <Button
            variant="outline"
            className="rounded-xs"
            onClick={async () => {
              await logout();
              router.replace("/");
            }}
          >
            <LogOut className="size-4" />
            {t("signOut")}
          </Button>
        </SettingsSection>
        <SettingsSection
          title={t("dangerTitle")}
          lead={t("dangerLead")}
          tone="danger"
        >
          <DeleteAccount />
        </SettingsSection>
      </SettingsSheet>
    </>
  );
}

/** The OAuth link flow comes back here with ?linked=<provider> or ?error=<code>. */
function useLinkResult() {
  const t = useTranslations("account");
  const params = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const linked = params.get("linked");
  const error = params.get("error");

  useEffect(() => {
    if (!linked && !error) return;
    if (linked) {
      toast.success(t("linked", { provider: linked }));
      void queryClient.invalidateQueries({
        queryKey: accountKeys.loginMethods(),
      });
    } else if (error === "already_linked") toast.error(t("alreadyLinked"));
    else toast.error(t("linkFailed"));
    router.replace("/account/security");
  }, [linked, error, t, router, queryClient]);
}

function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const t = useTranslations("account");
  const message = useValidationMessage();
  const queryClient = useQueryClient();
  const form = useForm<PasswordFormData>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    try {
      await changePassword({
        newPassword: values.newPassword,
        ...(hasPassword ? { currentPassword: values.currentPassword } : {}),
      });
      form.reset();
      void queryClient.invalidateQueries({
        queryKey: accountKeys.loginMethods(),
      });
      toast.success(t("passwordChanged"));
    } catch (error) {
      if (
        isAxiosError(error) &&
        error.response?.status === 400 &&
        hasPassword
      ) {
        form.setError("currentPassword", { message: t("wrongPassword") });
        return;
      }
      toast.error(t("passwordError"));
    }
  });

  const field = (
    name: keyof PasswordFormData,
    label: string,
    autoComplete: string,
  ) => (
    <Field>
      <FieldLabel htmlFor={`pw-${name}`}>{label}</FieldLabel>
      <Input
        id={`pw-${name}`}
        type="password"
        autoComplete={autoComplete}
        {...form.register(name)}
      />
      {errors[name] && (
        <FieldError>
          {message((errors[name] as RhfFieldError).message, "password")}
        </FieldError>
      )}
    </Field>
  );

  return (
    <form onSubmit={submit} noValidate className="max-w-md">
      <FieldGroup>
        {hasPassword &&
          field("currentPassword", t("currentPassword"), "current-password")}
        {field("newPassword", t("newPassword"), "new-password")}
        <PasswordRules value={form.watch("newPassword")} className="-mt-3" />
        {field("confirmPassword", t("confirmPassword"), "new-password")}
      </FieldGroup>
      <Button type="submit" className="mt-6 rounded-xs" disabled={isSubmitting}>
        {isSubmitting
          ? t("saving")
          : hasPassword
            ? t("changePassword")
            : t("setPassword")}
      </Button>
    </form>
  );
}

function Providers({ methods }: { methods: LoginMethods }) {
  const t = useTranslations("account");
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState<OAuthProvider | null>(null);
  const count = methods.providers.length + (methods.hasPassword ? 1 : 0);

  const link = async (provider: OAuthProvider) => {
    setBusy(provider);
    try {
      const { url } = await startProviderLink(provider);
      window.location.assign(url);
    } catch {
      toast.error(t("linkUnavailable"));
      setBusy(null);
    }
  };

  const unlink = async (provider: OAuthProvider) => {
    setBusy(provider);
    try {
      await unlinkProvider(provider);
      await queryClient.invalidateQueries({
        queryKey: accountKeys.loginMethods(),
      });
      toast.success(t("unlinked", { provider }));
    } catch {
      toast.error(t("unlinkError"));
    } finally {
      setBusy(null);
    }
  };

  return (
    <ul className="divide-y divide-border border-y border-border">
      {PROVIDERS.map(({ id, label }) => {
        const isLinked = methods.providers.includes(id);
        const lastMethod = isLinked && count <= 1;
        return (
          <li key={id} className="flex flex-wrap items-center gap-3 py-3">
            <span className="flex-1">
              <span className="block font-medium">{label}</span>
              <span className="block text-sm text-muted-foreground">
                {isLinked ? t("linkedState") : t("notLinked")}
                {lastMethod && ` · ${t("onlyMethod")}`}
              </span>
            </span>
            {isLinked ? (
              <Button
                size="sm"
                variant="outline"
                className="rounded-xs"
                disabled={busy !== null || lastMethod}
                onClick={() => void unlink(id)}
                aria-label={t("unlinkLabel", { provider: label })}
              >
                {t("unlink")}
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="rounded-xs"
                disabled={busy !== null}
                onClick={() => void link(id)}
                aria-label={t("linkLabel", { provider: label })}
              >
                {t("link")}
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
