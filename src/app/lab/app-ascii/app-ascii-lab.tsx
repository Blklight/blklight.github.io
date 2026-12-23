"use client";

import { useState } from "react";
import { AppTile } from "@/components/onboarding/app-tile";
import { SimpleFlipCard } from "@/components/onboarding/simple-flip-card";
import type { PlatformApp } from "@/types/api.types";

const app = (slug: string, name: string) =>
  ({ id: slug, slug, name, description: null }) as unknown as PlatformApp;

const APPS = [
  app("publisher", "Editorial"),
  app("notebook", "Caderno"),
  app("invoices", "Faturas"),
  app("contracts", "Contratos"),
];

export function AppAsciiLab() {
  const [selected, setSelected] = useState(false);
  const flip = () => setSelected((s) => !s);
  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-12 px-4 py-10">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">
          Arte ASCII nos cards de apps
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Passe o mouse: o desenho se mexe e acompanha o ponteiro. Também com Tab; no celular, uma vez ao aparecer.
        </p>
      </header>
      {APPS.map((app) => (
        <section key={app.slug}>
          <h2 className="mb-4 font-bold">{app.name}</h2>
          <div className="flex flex-wrap items-start gap-5">
            <div className="w-full max-w-[28rem]">
              <SimpleFlipCard
                app={app}
                selected={selected}
                onToggle={flip}
              />
            </div>
            {[250, 173, 138].map((width) => (
              <div key={width} style={{ width }}>
                <AppTile
                  app={app}
                  href="/lab/app-ascii"
                />
              </div>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
