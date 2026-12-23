"use client";

import { useState } from "react";
import { AsciiArt } from "@/components/ascii/ascii-art";
import { notebookScene } from "@/components/ascii/notebook";
import { AppTile } from "@/components/onboarding/app-tile";
import { SimpleFlipCard } from "@/components/onboarding/simple-flip-card";
import type { PlatformApp } from "@/types/api.types";

const NOTEBOOK = {
  id: "notebook",
  slug: "notebook",
  name: "Caderno",
  description: null,
} as unknown as PlatformApp;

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
      <section>
        <h2 className="mb-4 font-bold">Card grande: hoje e com a arte</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <SimpleFlipCard
            app={NOTEBOOK}
            selected={selected}
            onToggle={flip}
          />
          <SimpleFlipCard
            app={NOTEBOOK}
            selected={selected}
            onToggle={flip}
            art={<AsciiArt scene={notebookScene} className="mt-2 -mx-3 -mb-1" />}
          />
        </div>
      </section>
      <section>
        <h2 className="mb-4 font-bold">
          Card pequeno: hoje, com a arte, e nos tamanhos do celular
        </h2>
        <div className="flex flex-wrap items-start gap-5">
          {[250, 250, 173, 138].map((width, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed list
            <div key={i} style={{ width }}>
              <AppTile
                app={NOTEBOOK}
                href="/lab/app-ascii"
                art={
                  i > 0 && (
                    <AsciiArt
                      scene={notebookScene}
                      className="-mx-2 text-[0.3125rem]"
                    />
                  )
                }
              />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
