"use client";

import { useState } from "react";
import { AsciiArt } from "@/components/ascii/ascii-art";
import { notebookScene, turnedNotebookScene } from "@/components/ascii/notebook";
import { AppTile } from "@/components/onboarding/app-tile";
import { SimpleFlipCard } from "@/components/onboarding/simple-flip-card";
import type { PlatformApp } from "@/types/api.types";

const NOTEBOOK = {
  id: "notebook",
  slug: "notebook",
  name: "Caderno",
  description: null,
} as unknown as PlatformApp;

const OPTIONS = [
  { name: "A. De frente", scene: notebookScene },
  { name: "B. De lado", scene: turnedNotebookScene },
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
          Passe o mouse: as páginas viram e o caderno acompanha o ponteiro. Também
          com Tab; no celular, uma vez ao aparecer.
        </p>
      </header>
      {OPTIONS.map(({ name, scene }) => (
        <section key={name}>
          <h2 className="mb-4 font-bold">{name}</h2>
          <div className="flex flex-wrap items-start gap-5">
            <div className="w-full max-w-[28rem]">
              <SimpleFlipCard
                app={NOTEBOOK}
                selected={selected}
                onToggle={flip}
                art={<AsciiArt scene={scene} className="-mx-4 -mt-14" />}
              />
            </div>
            {[250, 173, 138].map((width) => (
              <div key={width} style={{ width }}>
                <AppTile
                  app={NOTEBOOK}
                  href="/lab/app-ascii"
                  art={
                    <AsciiArt
                      scene={scene}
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
