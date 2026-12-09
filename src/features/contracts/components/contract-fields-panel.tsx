"use client";

import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useHasApp } from "@/features/apps/queries";
import { useClients } from "@/features/invoices/queries";
import type { OwnerKey } from "@/features/invoices/types";
import { ContractApiError, saveContractFields } from "../api";
import { useContract, useContractMutation } from "../queries";
import {
  guessIdType,
  ID_TYPES,
  type IdType,
  partyIdType,
  validDocument,
} from "../tax-id";
import {
  type ContractFields,
  PARTY_ROLES,
  type Party,
  type PartyRole,
} from "../types";

const EMPTY: Edited = {
  parties: [],
  amountCents: null,
  currency: "BRL",
  paymentTerms: "",
  startsAt: null,
  endsAt: null,
  signBy: null,
};

/** Parties carry a local key while edited: removing one must not shift the others' inputs. */
type EditedParty = Party & { key: string };
type Edited = Omit<ContractFields, "parties"> & { parties: EditedParty[] };

const withKey = (p: Party): EditedParty => ({
  ...p,
  idType: partyIdType(p),
  key: crypto.randomUUID(),
});
const withoutKey = ({ key: _key, ...p }: EditedParty): Party => p;

// Ids are made here, not only on save, so the editor's signature areas can point to a party right away.
const newParty = (role: PartyRole): EditedParty => ({
  key: crypto.randomUUID(),
  id: crypto.randomUUID(),
  role,
  name: "",
  taxId: "",
  idType: "cpf",
  email: "",
  address: "",
});

const centsToInput = (cents: number | null) =>
  cents === null ? "" : (cents / 100).toFixed(2);
const inputToCents = (value: string) => {
  const n = Number(value.replace(",", "."));
  return value.trim() === "" || !Number.isFinite(n)
    ? null
    : Math.round(n * 100);
};

/** Parties, value and dates of a contract document, saved apart from its text. */
export function ContractFieldsPanel({
  documentId,
  organizationId,
  draftParties,
  onPartiesChange,
}: {
  documentId: string;
  organizationId: string | null;
  /** Unsaved parties from a previous opening of the panel. */
  draftParties?: Party[] | null;
  /** The parties as edited, unsaved included. */
  onPartiesChange?: (parties: Party[]) => void;
}) {
  const t = useTranslations("contracts.fields");
  const tErr = useTranslations("contracts.errors");
  const id = useId();
  const contract = useContract(documentId);
  const [fields, setFields] = useState<Edited>(EMPTY);
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const save = useContractMutation((f: ContractFields) =>
    saveContractFields(documentId, f),
  );

  const loaded = contract.data?.fields;
  // The draft belongs to the data seen on opening; a later load (after a save) takes the saved parties.
  const opened = useRef({ loaded, draft: draftParties });
  useEffect(() => {
    if (!loaded) return;
    const { current } = opened;
    const parties =
      loaded === current.loaded && current.draft
        ? current.draft
        : loaded.parties;
    setFields({ ...loaded, parties: parties.map(withKey) });
    setAmount(centsToInput(loaded.amountCents));
  }, [loaded]);

  const edited = fields.parties;
  useEffect(() => {
    if (fields !== EMPTY) onPartiesChange?.(edited.map(withoutKey));
  }, [fields, edited, onPartiesChange]);

  const owner: OwnerKey = organizationId ? `org:${organizationId}` : "me";
  const hasInvoices = useHasApp("invoices") === true;
  const clients = useClients(owner, hasInvoices);

  const setParty = (index: number, patch: Partial<Party>) =>
    setFields((f) => ({
      ...f,
      parties: f.parties.map((p, i) => (i === index ? { ...p, ...patch } : p)),
    }));
  const date = (value: string) => value || null;

  const onSave = () => {
    setStatus(null);
    save.mutate(
      {
        ...fields,
        parties: fields.parties.map(withoutKey),
        amountCents: inputToCents(amount),
      },
      {
        onSuccess: () => setStatus(t("saved")),
        onError: (e) =>
          setStatus(
            e instanceof ContractApiError ? tErr(e.code) : tErr("generic"),
          ),
      },
    );
  };

  if (contract.isPending)
    return <p className="p-4 text-sm text-muted-foreground">{t("loading")}</p>;

  return (
    <div className="flex flex-col gap-6 p-4">
      <section
        aria-labelledby={`${id}-parties`}
        className="flex flex-col gap-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h3
            id={`${id}-parties`}
            className="font-mono text-xs uppercase tracking-wider"
          >
            {t("parties")}
          </h3>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              setFields((f) => ({
                ...f,
                parties: [
                  ...f.parties,
                  newParty(
                    f.parties.some((p) => p.role === "client")
                      ? "witness"
                      : "client",
                  ),
                ],
              }))
            }
          >
            <Plus /> {t("addParty")}
          </Button>
        </div>
        {hasInvoices && (clients.data?.length ?? 0) > 0 && (
          <Select
            items={Object.fromEntries(
              (clients.data ?? []).map((c) => [c.id, c.name]),
            )}
            value={null}
            onValueChange={(v) => {
              const c = clients.data?.find((x) => x.id === v);
              if (!c) return;
              setFields((f) => ({
                ...f,
                parties: [
                  ...f.parties,
                  {
                    key: crypto.randomUUID(),
                    id: crypto.randomUUID(),
                    role: "client",
                    name: c.name,
                    taxId: c.taxId,
                    idType: guessIdType(c.taxId),
                    email: c.email,
                    address: c.address,
                  },
                ],
              }));
            }}
          >
            <SelectTrigger className="w-full" aria-label={t("importClient")}>
              <SelectValue placeholder={t("importClient")} />
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {(clients.data ?? []).map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        {fields.parties.length === 0 && (
          <p className="text-sm text-muted-foreground">{t("noParties")}</p>
        )}
        <ol className="flex flex-col gap-4">
          {fields.parties.map((party, i) => {
            const pid = `${id}-p${i}`;
            const idType = partyIdType(party);
            const badTaxId =
              party.taxId.trim() !== "" && !validDocument(party.taxId, idType);
            return (
              <li
                key={party.key}
                className="flex flex-col gap-2 border border-border p-3"
              >
                <div className="flex items-center gap-2">
                  <Select
                    items={Object.fromEntries(
                      PARTY_ROLES.map((r) => [r, t(`roles.${r}`)]),
                    )}
                    value={party.role}
                    onValueChange={(v) => setParty(i, { role: v as PartyRole })}
                  >
                    <SelectTrigger className="flex-1" aria-label={t("role")}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      {PARTY_ROLES.map((r) => (
                        <SelectItem key={r} value={r}>
                          {t(`roles.${r}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t("removeParty")}
                    onClick={() =>
                      setFields((f) => ({
                        ...f,
                        parties: f.parties.filter((_, j) => j !== i),
                      }))
                    }
                  >
                    <Trash2 />
                  </Button>
                </div>
                <Field>
                  <FieldLabel htmlFor={`${pid}-name`}>{t("name")}</FieldLabel>
                  <Input
                    id={`${pid}-name`}
                    value={party.name}
                    onChange={(e) => setParty(i, { name: e.target.value })}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor={`${pid}-tax`}>{t("taxId")}</FieldLabel>
                  <Select
                    items={Object.fromEntries(
                      ID_TYPES.map((k) => [k, t(`idTypes.${k}`)]),
                    )}
                    value={idType}
                    onValueChange={(v) => setParty(i, { idType: v as IdType })}
                  >
                    <SelectTrigger className="w-full" aria-label={t("idType")}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false}>
                      {ID_TYPES.map((k) => (
                        <SelectItem key={k} value={k}>
                          {t(`idTypes.${k}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    id={`${pid}-tax`}
                    value={party.taxId}
                    aria-invalid={badTaxId || undefined}
                    aria-describedby={badTaxId ? `${pid}-tax-hint` : undefined}
                    onChange={(e) => setParty(i, { taxId: e.target.value })}
                  />
                  {badTaxId && (
                    <p
                      id={`${pid}-tax-hint`}
                      className="text-xs text-muted-foreground"
                    >
                      {t("taxIdHint")}
                    </p>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor={`${pid}-user`}>
                    {t("account")}
                  </FieldLabel>
                  <Input
                    id={`${pid}-user`}
                    placeholder="@usuario"
                    autoComplete="off"
                    value={party.username ? `@${party.username}` : ""}
                    aria-describedby={`${pid}-user-hint`}
                    onChange={(e) =>
                      setParty(i, {
                        username:
                          e.target.value
                            .replace(/^@/, "")
                            .trim()
                            .toLowerCase() || undefined,
                      })
                    }
                  />
                  <p
                    id={`${pid}-user-hint`}
                    className="text-xs text-muted-foreground"
                  >
                    {t("accountHint")}
                  </p>
                </Field>
                <Field>
                  <FieldLabel htmlFor={`${pid}-email`}>{t("email")}</FieldLabel>
                  <Input
                    id={`${pid}-email`}
                    type="email"
                    value={party.email}
                    onChange={(e) => setParty(i, { email: e.target.value })}
                  />
                  {(contract.data?.emailCodeAvailable || party.emailCode) && (
                    <label
                      htmlFor={`${pid}-code`}
                      className="mt-1 flex items-start gap-2 text-sm"
                    >
                      <Checkbox
                        id={`${pid}-code`}
                        checked={party.emailCode === true}
                        disabled={!party.email.trim() && !party.emailCode}
                        onCheckedChange={(v) =>
                          setParty(i, { emailCode: v === true || undefined })
                        }
                        className="mt-0.5"
                      />
                      {t("emailCode")}
                    </label>
                  )}
                </Field>
                <Field>
                  <FieldLabel htmlFor={`${pid}-address`}>
                    {t("address")}
                  </FieldLabel>
                  <Textarea
                    id={`${pid}-address`}
                    rows={2}
                    value={party.address}
                    onChange={(e) => setParty(i, { address: e.target.value })}
                  />
                </Field>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby={`${id}-terms`} className="flex flex-col gap-3">
        <h3
          id={`${id}-terms`}
          className="font-mono text-xs uppercase tracking-wider"
        >
          {t("terms")}
        </h3>
        <div className="grid grid-cols-[1fr_6rem] gap-2">
          <Field>
            <FieldLabel htmlFor={`${id}-amount`}>{t("amount")}</FieldLabel>
            <Input
              id={`${id}-amount`}
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-currency`}>{t("currency")}</FieldLabel>
            <Input
              id={`${id}-currency`}
              maxLength={3}
              value={fields.currency}
              onChange={(e) =>
                setFields((f) => ({
                  ...f,
                  currency: e.target.value.toUpperCase(),
                }))
              }
            />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor={`${id}-payment`}>{t("paymentTerms")}</FieldLabel>
          <Textarea
            id={`${id}-payment`}
            rows={2}
            value={fields.paymentTerms}
            onChange={(e) =>
              setFields((f) => ({ ...f, paymentTerms: e.target.value }))
            }
          />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field>
            <FieldLabel htmlFor={`${id}-start`}>{t("startsAt")}</FieldLabel>
            <Input
              id={`${id}-start`}
              type="date"
              value={fields.startsAt ?? ""}
              onChange={(e) =>
                setFields((f) => ({ ...f, startsAt: date(e.target.value) }))
              }
            />
          </Field>
          <Field>
            <FieldLabel htmlFor={`${id}-end`}>{t("endsAt")}</FieldLabel>
            <Input
              id={`${id}-end`}
              type="date"
              value={fields.endsAt ?? ""}
              onChange={(e) =>
                setFields((f) => ({ ...f, endsAt: date(e.target.value) }))
              }
            />
          </Field>
        </div>
        <Field>
          <FieldLabel htmlFor={`${id}-signby`}>{t("signBy")}</FieldLabel>
          <Input
            id={`${id}-signby`}
            type="date"
            value={fields.signBy ?? ""}
            onChange={(e) =>
              setFields((f) => ({ ...f, signBy: date(e.target.value) }))
            }
          />
        </Field>
      </section>

      <div className="flex items-center gap-3">
        <Button type="button" onClick={onSave} disabled={save.isPending}>
          {save.isPending ? t("saving") : t("save")}
        </Button>
        <output className="text-sm text-muted-foreground">{status}</output>
      </div>
    </div>
  );
}
