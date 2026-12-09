"use client";

import {
  type NodeViewProps,
  NodeViewWrapper,
  ReactNodeViewRenderer,
} from "@tiptap/react";
import { useTranslations } from "next-intl";
import { createContext, useContext } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SignatureArea } from "@/features/contracts/components/signature-area";
import {
  SIGNATURE_MODES,
  SignatureAreaNode,
  type SignatureMode,
  signatureAreaAttrs,
} from "@/features/contracts/signature-area";
import { formatDocument, partyIdType } from "@/features/contracts/tax-id";
import { type Party, partyOf } from "@/features/contracts/types";

/** The contract's parties, for the signature areas in the editor. */
export const ContractPartiesContext = createContext<Party[]>([]);

const TRIGGER = "h-7 w-auto min-w-36 rounded-xs text-xs";
const NONE = "__none";

function SignatureAreaView({
  node,
  updateAttributes,
  selected,
}: NodeViewProps) {
  const t = useTranslations("contracts.signature");
  const tRoles = useTranslations("contracts.fields.roles");
  const parties = useContext(ContractPartiesContext);
  const attrs = signatureAreaAttrs(node.attrs);
  const { mode, party } = attrs;
  const current = partyOf(parties, party);
  // No party and not on the platform: label, name and document are typed here.
  const typed = !current && mode !== "platform";
  const field = (key: "label" | "name" | "document", label: string) => (
    <input
      aria-label={label}
      value={attrs[key]}
      maxLength={200}
      placeholder={key === "label" ? t("party") : "______________________"}
      onChange={(e) => updateAttributes({ [key]: e.target.value })}
      className="min-w-0 max-w-full bg-transparent font-[inherit] uppercase outline-none placeholder:text-current placeholder:opacity-60 focus-visible:ring-1 focus-visible:ring-current"
      style={{ fieldSizing: "content" } as React.CSSProperties}
    />
  );
  // Saved parties have ids; the index is only for drafts from before ids.
  const keyOf = (p: Party, i: number) => p.id ?? `#${i}`;
  const partyItems: Record<string, string> = Object.fromEntries([
    [NONE, t("noParty")],
    ...parties.map((p, i) => [
      keyOf(p, i),
      p.name ? `${tRoles(p.role)} · ${p.name}` : tRoles(p.role),
    ]),
  ]);
  const currentKey = current ? keyOf(current, parties.indexOf(current)) : NONE;
  const modeItems = Object.fromEntries(
    SIGNATURE_MODES.map((m) => [m, t(`modes.${m}`)]),
  );

  return (
    <NodeViewWrapper
      data-signature-area
      contentEditable={false}
      className={`group relative rounded-xs outline-offset-4 ${selected ? "outline-2 outline-foreground" : ""}`}
    >
      <div className="absolute -top-2 right-0 z-10 flex gap-1 font-mono opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 data-[open]:opacity-100">
        <Select
          items={partyItems}
          value={currentKey}
          onValueChange={(v) =>
            updateAttributes({
              party:
                v === null || v === NONE
                  ? null
                  : v.startsWith("#")
                    ? Number(v.slice(1))
                    : v,
            })
          }
        >
          <SelectTrigger aria-label={t("party")} className={TRIGGER}>
            <SelectValue placeholder={t("pickParty")} />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(partyItems).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
            {parties.length === 0 && (
              <p className="px-2 py-1.5 text-xs text-muted-foreground">
                {t("noParties")}
              </p>
            )}
          </SelectContent>
        </Select>
        <Select
          items={modeItems}
          value={mode}
          onValueChange={(v) => v && updateAttributes({ mode: v })}
        >
          <SelectTrigger aria-label={t("mode")} className={TRIGGER}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SIGNATURE_MODES.map((m) => (
              <SelectItem key={m} value={m}>
                {modeItems[m]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <SignatureArea
        mode={mode as SignatureMode}
        role={
          current
            ? tRoles(current.role)
            : typed
              ? field("label", t("typedLabel"))
              : t("party")
        }
        name={current?.name ?? (typed ? field("name", t("typedName")) : "")}
        document={
          current?.taxId
            ? formatDocument(current.taxId, partyIdType(current))
            : typed
              ? field("document", t("typedDocument"))
              : ""
        }
        labels={{
          name: t("name"),
          document: t("document"),
          awaiting: t("awaiting"),
          footer: t(`footer.${mode}`),
        }}
      />
    </NodeViewWrapper>
  );
}

export const SignatureAreaWithView = SignatureAreaNode.extend({
  addNodeView() {
    return ReactNodeViewRenderer(SignatureAreaView);
  },
});
