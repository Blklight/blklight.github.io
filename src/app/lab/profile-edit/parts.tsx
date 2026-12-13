"use client";

import {
  Briefcase,
  Check,
  Globe,
  ImageIcon,
  Link2,
  Plus,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useState } from "react";
import { CoverImage } from "@/components/document/cover-image";
import {
  type CoverImageSettings,
  DEFAULT_COVER_SETTINGS,
} from "@/components/document/cover-image-editor";
import { CoverLookPanel } from "@/components/document/cover-look-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export const SAMPLE = {
  name: "Ultimate Mercer",
  username: "ultimate",
  avatar: "/avatar.png",
  cover: "/blklight-seo.jpg",
  bio: "Escritor e desenvolvedor. Construo o Blklight.",
};

const DOC_COVERS = [
  { id: "a", title: "Escrever é voltar ao começo", src: "/blklight-seo.jpg" },
  { id: "b", title: "Do rascunho à leitura pública", src: "/avatar.png" },
  { id: "c", title: "Manual do selo", src: "/ultimate-mercer-logo.jpg" },
  { id: "d", title: "Holo", src: "/badges/holo-bg.jpg" },
];

type Network = {
  key: string;
  label: string;
  /** File in /public/social; null draws a monogram. */
  icon: string | null;
  dark?: boolean;
  /** Fixed part before the handle. */
  base?: string;
};

export const MAIN_NETWORKS: Network[] = [
  { key: "website", label: "Site", icon: null },
  { key: "github", label: "GitHub", icon: "github", dark: true, base: "github.com/" },
  { key: "twitter", label: "X", icon: "x", dark: true, base: "x.com/" },
  { key: "linkedin", label: "LinkedIn", icon: "linkedin", base: "linkedin.com/in/" },
  { key: "instagram", label: "Instagram", icon: "instagram", base: "instagram.com/" },
  { key: "bluesky", label: "Bluesky", icon: "bluesky", base: "bsky.app/profile/" },
];

const EXTRA_GROUPS: { label: string; items: Network[] }[] = [
  {
    label: "Vídeo e stream",
    items: [
      { key: "youtube", label: "YouTube", icon: "youtube", base: "youtube.com/@" },
      { key: "twitch", label: "Twitch", icon: "twitch", base: "twitch.tv/" },
      { key: "tiktok", label: "TikTok", icon: "tiktok", dark: true, base: "tiktok.com/@" },
    ],
  },
  {
    label: "Dev",
    items: [
      { key: "gitlab", label: "GitLab", icon: "gitlab", base: "gitlab.com/" },
      { key: "codepen", label: "CodePen", icon: null, base: "codepen.io/" },
      { key: "devto", label: "dev.to", icon: "devto", dark: true, base: "dev.to/" },
      { key: "stackoverflow", label: "Stack Overflow", icon: "stackoverflow", base: "stackoverflow.com/users/" },
    ],
  },
  {
    label: "Design",
    items: [
      { key: "dribbble", label: "Dribbble", icon: "dribbble", base: "dribbble.com/" },
      { key: "behance", label: "Behance", icon: "behance", base: "behance.net/" },
      { key: "figma", label: "Figma", icon: "figma", base: "figma.com/@" },
    ],
  },
  {
    label: "Escrita e social",
    items: [
      { key: "medium", label: "Medium", icon: null, base: "medium.com/@" },
      { key: "substack", label: "Substack", icon: null },
      { key: "mastodon", label: "Mastodon", icon: "mastodon" },
      { key: "threads", label: "Threads", icon: "threads", dark: true, base: "threads.net/@" },
      { key: "discord", label: "Discord", icon: "discord" },
    ],
  },
];

export function NetworkIcon({ n, className }: { n: Network; className?: string }) {
  if (!n.icon)
    return n.key === "website" ? (
      <Globe className={cn("size-4", className)} aria-hidden />
    ) : (
      <span
        aria-hidden
        className={cn(
          "grid size-4 place-items-center rounded-xs bg-foreground font-mono text-[0.6rem] font-bold text-background",
          className,
        )}
      >
        {n.label[0]}
      </span>
    );
  return (
    <>
      {/* biome-ignore lint/performance/noImgElement: tiny static svg */}
      <img src={`/social/${n.icon}.svg`} alt="" className={cn("size-4", n.dark && "dark:hidden", className)} />
      {n.dark && (
        // biome-ignore lint/performance/noImgElement: tiny static svg
        <img src={`/social/${n.icon}-on-dark.svg`} alt="" className={cn("hidden size-4 dark:block", className)} />
      )}
    </>
  );
}

/** Section title used by every variant: display mono, one ink rule. */
export function Heading({ title, lead }: { title: string; lead?: string }) {
  return (
    <div className="mb-6">
      <h2 className="font-mono text-xl font-bold uppercase tracking-tight">{title}</h2>
      {lead && <p className="mt-1 text-sm text-muted-foreground">{lead}</p>}
    </div>
  );
}

function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-muted-foreground">
      {children}
    </label>
  );
}

export function ImagesSection() {
  const [source, setSource] = useState<"upload" | "document">("upload");
  const [picked, setPicked] = useState("a");
  const [pane, setPane] = useState<"image" | "look">("image");
  const [look, setLook] = useState<CoverImageSettings>(DEFAULT_COVER_SETTINGS);
  const cover =
    (source === "document" ? DOC_COVERS.find((d) => d.id === picked)?.src : null) ?? SAMPLE.cover;
  return (
    <div className="flex flex-col">
      <Block title="Foto" lead="Aparece no crachá, nos seus textos e nos comentários.">
        <div className="flex items-center gap-5">
          {/* biome-ignore lint/performance/noImgElement: lab */}
          <img src={SAMPLE.avatar} alt="" className="size-24 rounded-xs border border-foreground object-cover" />
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" className="rounded-xs"><Upload /> Enviar foto</Button>
              <Button variant="ghost" className="rounded-xs"><Link2 /> Colar link</Button>
              <Button variant="ghost" className="rounded-xs text-muted-foreground">Remover</Button>
            </div>
            <p className="text-xs text-muted-foreground">Quadrada, até 5 MB.</p>
          </div>
        </div>
      </Block>

      <Block title="Capa" lead="A faixa no topo do seu perfil.">
        <div className="sticky top-16 z-10 bg-background pb-3">
          <CoverImage
            src={cover}
            cover={look}
            className="h-44 w-full border border-foreground md:h-56"
            style={{ height: undefined }}
          />
        </div>
        <div className="border border-foreground">
          <div role="tablist" aria-label="Capa" className="flex border-b border-foreground">
            {(
              [
                ["image", "Imagem", ImageIcon],
                ["look", "Aparência", SlidersHorizontal],
              ] as const
            ).map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={pane === value}
                onClick={() => setPane(value)}
                className={cn(
                  "flex h-10 flex-1 items-center justify-center gap-2 border-r border-foreground font-mono text-xs uppercase tracking-wider last:border-r-0",
                  pane === value ? "bg-foreground text-background" : "hover:bg-muted",
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </button>
            ))}
          </div>
          {pane === "image" ? (
            <div className="flex flex-col gap-4 p-4">
              <div role="radiogroup" aria-label="Origem da capa" className="flex flex-wrap gap-4">
                {(
                  [
                    ["upload", "Enviar uma imagem"],
                    ["document", "Usar a capa de um documento"],
                  ] as const
                ).map(([value, label]) => (
                  <label key={value} className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name="cover-source"
                      checked={source === value}
                      onChange={() => setSource(value)}
                      className="size-4 accent-foreground"
                    />
                    {label}
                  </label>
                ))}
              </div>
              {source === "upload" ? (
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="outline" className="rounded-xs"><Upload /> Escolher arquivo</Button>
                  <Button variant="ghost" className="rounded-xs"><Link2 /> Colar link</Button>
                  <span className="text-xs text-muted-foreground">Imagem larga, até 10 MB.</span>
                </div>
              ) : (
                <div role="radiogroup" aria-label="Capas dos seus documentos" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {DOC_COVERS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      role="radio"
                      aria-checked={picked === d.id}
                      onClick={() => setPicked(d.id)}
                      className={cn(
                        "relative text-left outline-offset-2",
                        picked === d.id && "outline-2 outline-solid outline-foreground",
                      )}
                    >
                      {/* biome-ignore lint/performance/noImgElement: lab */}
                      <img src={d.src} alt="" className="aspect-video w-full border border-foreground object-cover" />
                      <span className="mt-1 block truncate text-xs">{d.title}</span>
                      {picked === d.id && (
                        <Check className="absolute top-1.5 right-1.5 size-5 rounded-xs bg-foreground p-0.5 text-background" aria-hidden />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <CoverLookPanel coverImage={cover} settings={look} onSettingsChange={setLook} card />
          )}
        </div>
      </Block>
    </div>
  );
}

/** One part of a tab: title and lead on the left, fields on the right, ink rule between. */
export function Block({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-4 border-t border-foreground py-8 first:border-t-0 first:pt-0 xl:grid-cols-[12rem_minmax(0,1fr)] xl:gap-10">
      <div>
        <h3 className="font-mono text-sm font-bold uppercase tracking-wider">{title}</h3>
        {lead && <p className="mt-1 text-sm text-muted-foreground">{lead}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function AboutSection({
  bio,
  onBio,
  name,
  onName,
}: {
  bio: string;
  onBio: (v: string) => void;
  name: string;
  onName: (v: string) => void;
}) {
  return (
    <div className="flex flex-col">
      <Block title="Identidade" lead="Como você aparece no crachá e nos seus textos.">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="lab-name">Nome de exibição</Label>
          <Input id="lab-name" value={name} onChange={(e) => onName(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="lab-user">Usuário</Label>
          <InputGroup className="rounded-xs">
            <InputGroupAddon><InputGroupText>@</InputGroupText></InputGroupAddon>
            <InputGroupInput id="lab-user" defaultValue={SAMPLE.username} />
          </InputGroup>
        </div>
      </div>
      </Block>
      <Block title="Sobre" lead="A bio pública e uma segunda, só para quem segue você.">
      <div className="flex flex-col gap-6">
      <div>
        <div className="flex items-baseline justify-between">
          <Label htmlFor="lab-bio">Bio</Label>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">{bio.length}/300</span>
        </div>
        <Textarea id="lab-bio" rows={4} value={bio} maxLength={300} onChange={(e) => onBio(e.target.value)} />
        <p className="mt-1.5 text-xs text-muted-foreground">Visível para todos.</p>
      </div>
      <div>
        <div className="flex items-baseline justify-between">
          <Label htmlFor="lab-bio2">Bio para seguidores</Label>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">0/150</span>
        </div>
        <Textarea id="lab-bio2" rows={3} />
        <p className="mt-1.5 text-xs text-muted-foreground">Só quem você aprova vê.</p>
      </div>
      </div>
      </Block>
    </div>
  );
}

export function LinksSection() {
  const [extra, setExtra] = useState<Network[]>([EXTRA_GROUPS[0].items[0]]);
  const taken = new Set(extra.map((n) => n.key));
  const row = (n: Network, removable: boolean) => (
    <InputGroup key={n.key} className="h-10 rounded-xs">
      <InputGroupAddon className="h-full w-36 shrink-0 gap-2.5 border-r border-border pr-3">
        <NetworkIcon n={n} />
        <span className="truncate font-mono text-xs text-foreground">{n.label}</span>
      </InputGroupAddon>
      {n.base && (
        <InputGroupAddon className="pr-0 pl-3">
          <InputGroupText className="font-mono text-xs">{n.base}</InputGroupText>
        </InputGroupAddon>
      )}
      <InputGroupInput
        aria-label={n.label}
        placeholder={n.base ? "usuario" : "https://"}
        defaultValue={n.key === "github" ? "ultimatemercer" : n.key === "website" ? "https://ultimatemercer.com" : ""}
        className={cn("font-mono text-sm", n.base && "pl-0.5")}
      />
      {removable && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton aria-label={`Remover ${n.label}`} size="icon-xs" onClick={() => setExtra((xs) => xs.filter((x) => x.key !== n.key))}>
            <X />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
  return (
    <div className="flex flex-col">
      <Block title="Principais" lead="Aparecem no seu perfil e no verso do crachá. Deixe vazio o que não usa.">
        <div className="flex flex-col gap-2.5">{MAIN_NETWORKS.map((n) => row(n, false))}</div>
      </Block>
      <Block title="Outras redes" lead="Escolha abaixo para adicionar um campo.">
        {extra.length > 0 && <div className="mb-6 flex flex-col gap-2.5">{extra.map((n) => row(n, true))}</div>}
        <dl className="border border-foreground">
          {EXTRA_GROUPS.map((g) => (
            <div key={g.label} className="grid border-t border-foreground first:border-t-0 sm:grid-cols-[10rem_minmax(0,1fr)]">
              <dt className="border-foreground bg-muted/60 px-3 py-2.5 font-mono text-xs uppercase tracking-wider text-muted-foreground sm:border-r">
                {g.label}
              </dt>
              <dd className="flex flex-wrap gap-2 p-2.5">
                {g.items.map((n) => {
                  const on = taken.has(n.key);
                  return (
                    <button
                      key={n.key}
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setExtra((xs) => (on ? xs.filter((x) => x.key !== n.key) : [...xs, n]))
                      }
                      className={cn(
                        "flex h-8 items-center gap-2 rounded-xs border px-2.5 text-sm transition-colors",
                        on
                          ? "border-foreground bg-foreground text-background"
                          : "border-border hover:border-foreground",
                      )}
                    >
                      <span className={cn("grid size-5 place-items-center rounded-xs", on && "bg-background")}>
                        <NetworkIcon n={n} />
                      </span>
                      {n.label}
                      {on ? <Check className="size-3.5" aria-hidden /> : <Plus className="size-3.5 text-muted-foreground" aria-hidden />}
                    </button>
                  );
                })}
              </dd>
            </div>
          ))}
        </dl>
      </Block>
    </div>
  );
}

const JOBS = [
  { title: "Desenvolvedor front-end", company: "Blklight", place: "Remoto", period: "abr. de 2024 — atual" },
  { title: "Designer de interfaces", company: "Estúdio Prensa", place: "São Paulo", period: "jan. de 2021 — mar. de 2024" },
];

export function ExperienceSection() {
  const [adding, setAdding] = useState(false);
  const [current, setCurrent] = useState(false);
  return (
    <div className="flex flex-col">
      <Block title="Trabalhos" lead="Do mais recente ao mais antigo, como no seu perfil.">
        <ul className="border-y border-foreground">
          {JOBS.map((j) => (
            <li key={j.title} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 border-b border-border py-4 last:border-b-0 sm:grid-cols-[9rem_minmax(0,1fr)_auto]">
              <p className="hidden font-mono text-xs text-muted-foreground sm:block">{j.period}</p>
              <div className="min-w-0">
                <p className="font-semibold">{j.title}</p>
                <p className="text-sm">{j.company} · {j.place}</p>
                <p className="font-mono text-xs text-muted-foreground sm:hidden">{j.period}</p>
              </div>
              <div className="flex">
                <Button variant="ghost" size="sm" className="rounded-xs">Editar</Button>
                <Button variant="ghost" size="icon-sm" aria-label={`Remover ${j.title}`}><Trash2 /></Button>
              </div>
            </li>
          ))}
        </ul>
        {!adding && (
          <Button variant="outline" className="mt-4 rounded-xs" onClick={() => setAdding(true)}>
            <Plus /> Adicionar experiência
          </Button>
        )}
      </Block>
      {adding && (
        <Block title="Nova experiência" lead="Entra na lista pela data de início.">
          <div className="border-2 border-foreground">
            <div className="flex items-center justify-between bg-foreground px-4 py-2 font-mono text-xs uppercase tracking-widest text-background">
              <span className="flex items-center gap-2"><Briefcase className="size-4" aria-hidden /> Trabalho</span>
              <button type="button" aria-label="Cancelar" onClick={() => setAdding(false)}><X className="size-4" /></button>
            </div>
            <div className="grid gap-4 p-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="job-title">Cargo</Label>
                <Input id="job-title" placeholder="Desenvolvedora front-end" />
              </div>
              <div>
                <Label htmlFor="job-company">Empresa</Label>
                <Input id="job-company" placeholder="Blklight" />
              </div>
              <div>
                <Label htmlFor="job-place">Local</Label>
                <Input id="job-place" placeholder="Remoto" />
              </div>
              <div>
                <Label htmlFor="job-start">Início</Label>
                <Input id="job-start" type="month" />
              </div>
              <div>
                <Label htmlFor="job-end">Fim</Label>
                <Input id="job-end" type="month" disabled={current} />
              </div>
              <label className="flex items-center gap-2 text-sm sm:col-span-2">
                <input type="checkbox" checked={current} onChange={(e) => setCurrent(e.target.checked)} className="size-4 accent-foreground" />
                Trabalho aqui atualmente
              </label>
              <div className="sm:col-span-2">
                <Label htmlFor="job-desc">Descrição</Label>
                <Textarea id="job-desc" rows={3} placeholder="O que você fez, em poucas linhas." />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-foreground p-3">
              <Button variant="ghost" className="rounded-xs" onClick={() => setAdding(false)}>Cancelar</Button>
              <Button className="rounded-xs">Adicionar à lista</Button>
            </div>
          </div>
        </Block>
      )}
    </div>
  );
}

export const SECTIONS = [
  { id: "images", label: "Imagens" },
  { id: "about", label: "Sobre" },
  { id: "links", label: "Links" },
  { id: "experience", label: "Experiência" },
] as const;
export type SectionId = (typeof SECTIONS)[number]["id"];

export function SectionBody({
  id,
  ...about
}: {
  id: SectionId;
  bio: string;
  onBio: (v: string) => void;
  name: string;
  onName: (v: string) => void;
}) {
  if (id === "images") return <ImagesSection />;
  if (id === "about") return <AboutSection {...about} />;
  if (id === "links") return <LinksSection />;
  return <ExperienceSection />;
}
