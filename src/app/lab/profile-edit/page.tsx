"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { AccountVariant } from "./account";
import { SideVariant, SingleVariant, TabsVariant } from "./variants";

const SCREENS = {
  profile: {
    label: "Editar perfil",
    variants: [
      ["A", "Abas + prévia", () => <TabsVariant />],
      ["B", "Menu lateral", () => <SideVariant />],
      ["C", "Página única", () => <SingleVariant />],
    ],
  },
  account: {
    label: "Minha conta",
    variants: [
      ["A", "Régua em duas colunas", () => <AccountVariant kind="ruled" />],
      ["B", "Folha única", () => <AccountVariant kind="sheet" />],
      ["C", "Ficha impressa", () => <AccountVariant kind="form" />],
    ],
  },
} as const;

type Screen = keyof typeof SCREENS;

function Toggle<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex border border-foreground">
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={value === v}
          onClick={() => onChange(v)}
          className={cn(
            "h-9 px-3 font-mono text-xs uppercase tracking-wider",
            value === v ? "bg-foreground text-background" : "hover:bg-muted",
          )}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export default function ProfileEditLab() {
  const [screen, setScreen] = useState<Screen>("profile");
  const [variant, setVariant] = useState(0);
  const current = SCREENS[screen];
  const Render = current.variants[variant][2];
  return (
    <div className="w-full px-4 py-6 md:px-10">
      <div className="sticky top-0 z-30 -mx-4 -mt-6 mb-10 flex flex-wrap items-center gap-3 border-b border-foreground bg-background px-4 py-3 md:-mx-10 md:px-10">
        <Toggle
          label="Tela"
          value={screen}
          options={Object.entries(SCREENS).map(([k, s]) => [k as Screen, s.label] as const)}
          onChange={(s) => {
            setScreen(s);
            setVariant(0);
          }}
        />
        <Toggle
          label="Variante"
          value={String(variant)}
          options={current.variants.map(([letter, name], i) => [String(i), `${letter} · ${name}`] as const)}
          onChange={(v) => setVariant(Number(v))}
        />
      </div>
      <Render />
    </div>
  );
}
