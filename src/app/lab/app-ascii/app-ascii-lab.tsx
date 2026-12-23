"use client";

import { useState } from "react";
import { AsciiArt } from "@/components/ascii/ascii-art";
import { contractScene } from "@/components/ascii/contract";
import { notebookScene } from "@/components/ascii/notebook";
import { quillScene } from "@/components/ascii/quill";
import { receiptScene } from "@/components/ascii/receipt";
import { AppTile } from "@/components/onboarding/app-tile";
import { SimpleFlipCard } from "@/components/onboarding/simple-flip-card";
import type { PlatformApp } from "@/types/api.types";

const app = (slug: string, name: string) =>
  ({ id: slug, slug, name, description: null }) as unknown as PlatformApp;

const APPS = [
  { app: app("publisher", "Editorial"), scene: quillScene, duration: 5200 },
  { app: app("notebook", "Caderno"), scene: notebookScene, duration: 3200 },
  { app: app("invoices", "Faturas"), scene: receiptScene, duration: 4200 },
  { app: app("contracts", "Contratos"), scene: contractScene, duration: 4800 },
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
      {APPS.map(({ app, scene, duration }) => (
        <section key={app.slug}>
          <h2 className="mb-4 font-bold">{app.name}</h2>
          <div className="flex flex-wrap items-start gap-5">
            <div className="w-full max-w-[28rem]">
              <SimpleFlipCard
                app={app}
                selected={selected}
                onToggle={flip}
                art={<AsciiArt scene={scene} duration={duration} className="-mx-4 -mt-14" />}
              />
            </div>
            {[250, 173, 138].map((width) => (
              <div key={width} style={{ width }}>
                <AppTile
                  app={app}
                  href="/lab/app-ascii"
                  art={
                    <AsciiArt
                      scene={scene}
                      duration={duration}
                      className="-mx-2 -mt-6 text-[0.3125rem]"
                    />
                  }
                />
              </div>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
