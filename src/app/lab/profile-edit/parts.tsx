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
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  const cover = source === "document" ? DOC_COVERS.find((d) => d.id === picked)?.src : SAMPLE.cover;
  return (
    <div className="flex flex-col gap-10">
      <div>
        <Label>Foto</Label>
        <div className="flex items-center gap-5">
          {/* biome-ignore lint/performance/noImgElement: lab */}
          <img src={SAMPLE.avatar} alt="" className="size-24 rounded-xs border border-foreground object-cover" />
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm"><Upload /> Enviar foto</Button>
              <Button variant="ghost" size="sm"><Link2 /> Colar link</Button>
              <Button variant="ghost" size="sm" className="text-muted-foreground">Remover</Button>
            </div>
            <p className="text-xs text-muted-foreground">Quadrada, até 5 MB.</p>
          </div>
        </div>
      </div>

      <div>
        <Label>Capa</Label>
        {/* biome-ignore lint/performance/noImgElement: lab */}
        <img src={cover} alt="" className="h-40 w-full border border-foreground object-cover md:h-52" />
        <div role="radiogroup" aria-label="Origem da capa" className="mt-3 inline-flex border border-foreground">
          {(
            [
              ["upload", "Enviar imagem", Upload],
              ["document", "De um documento", ImageIcon],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={source === value}
              onClick={() => setSource(value)}
              className={cn(
                "flex h-9 items-center gap-2 px-3 font-mono text-xs uppercase tracking-wider",
                source === value ? "bg-foreground text-background" : "hover:bg-muted",
              )}
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </button>
          ))}
        </div>
        {source === "upload" ? (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm"><Upload /> Escolher arquivo</Button>
            <Button variant="ghost" size="sm"><Link2 /> Colar link</Button>
            <span className="text-xs text-muted-foreground">Imagem larga, até 10 MB.</span>
          </div>
        ) : (
          <div role="radiogroup" aria-label="Capas dos seus documentos" className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {DOC_COVERS.map((d) => (
              <button
                key={d.id}
                type="button"
                role="radio"
                aria-checked={picked === d.id}
                onClick={() => setPicked(d.id)}
                className={cn(
                  "group relative text-left outline-offset-2",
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
        <Button variant="outline" size="sm" className="mt-4"><SlidersHorizontal /> Ajustar aparência</Button>
      </div>

      <div>
        <Label>Crachá</Label>
        <div className="relative flex h-28 items-center justify-between overflow-hidden border border-dashed border-foreground px-5">
          <span aria-hidden className="absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent_0_9px,rgb(0_0_0/0.07)_9px_11px)]" />
          <p className="relative max-w-xs text-sm text-muted-foreground">Escolher o modelo do crachá que aparece no seu perfil.</p>
          <span className="-rotate-6 relative border-2 border-foreground px-1.5 py-0.5 font-mono text-xs font-semibold uppercase tracking-wider">Em breve</span>
        </div>
      </div>
    </div>
  );
}

export function AboutSection({ bio, onBio }: { bio: string; onBio: (v: string) => void }) {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="lab-name">Nome de exibição</Label>
          <Input id="lab-name" defaultValue={SAMPLE.name} />
        </div>
        <div>
          <Label htmlFor="lab-user">Usuário</Label>
          <InputGroup className="rounded-xs">
            <InputGroupAddon><InputGroupText>@</InputGroupText></InputGroupAddon>
            <InputGroupInput id="lab-user" defaultValue={SAMPLE.username} />
          </InputGroup>
        </div>
      </div>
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
  );
}

export function LinksSection() {
  const [extra, setExtra] = useState<Network[]>([
    EXTRA_GROUPS[0].items[0],
  ]);
  const taken = new Set(extra.map((n) => n.key));
  const row = (n: Network, removable: boolean) => (
    <div key={n.key} className="flex items-center gap-2">
      <InputGroup className="rounded-xs">
        <InputGroupAddon className="gap-2 border-r border-border pr-2">
          <NetworkIcon n={n} />
          <span className="w-20 truncate font-mono text-xs text-foreground">{n.label}</span>
        </InputGroupAddon>
        {n.base && (
          <InputGroupAddon className="pr-0 pl-2">
            <InputGroupText className="font-mono text-xs">{n.base}</InputGroupText>
          </InputGroupAddon>
        )}
        <InputGroupInput
          aria-label={n.label}
          placeholder={n.base ? "usuario" : "https://"}
          defaultValue={n.key === "github" ? "ultimatemercer" : n.key === "website" ? "https://ultimatemercer.com" : ""}
          className={n.base ? "pl-0" : undefined}
        />
        {removable && (
          <InputGroupAddon align="inline-end">
            <InputGroupButton aria-label={`Remover ${n.label}`} size="icon-xs" onClick={() => setExtra((xs) => xs.filter((x) => x.key !== n.key))}>
              <X />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>
    </div>
  );
  return (
    <div className="flex max-w-2xl flex-col gap-3">
      {MAIN_NETWORKS.map((n) => row(n, false))}
      {extra.map((n) => row(n, true))}
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" className="mt-1 w-fit rounded-xs" />}>
          <Plus /> Adicionar rede
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="max-h-80 w-56">
          {EXTRA_GROUPS.map((g, i) => (
            <DropdownMenuGroup key={g.label}>
              {i > 0 && <DropdownMenuSeparator />}
              <DropdownMenuLabel>{g.label}</DropdownMenuLabel>
              {g.items.map((n) => (
                <DropdownMenuItem key={n.key} disabled={taken.has(n.key)} onClick={() => setExtra((xs) => [...xs, n])}>
                  <NetworkIcon n={n} />
                  {n.label}
                  {taken.has(n.key) && <Check className="ml-auto" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

const JOBS = [
  { title: "Desenvolvedor front-end", company: "Blklight", place: "Remoto", period: "abr. de 2024 — atual" },
  { title: "Designer de interfaces", company: "Estúdio Prensa", place: "São Paulo", period: "jan. de 2021 — mar. de 2024" },
];

export function ExperienceSection() {
  return (
    <div className="max-w-3xl">
      <ul>
        {JOBS.map((j) => (
          <li key={j.title} className="flex items-start gap-4 border-b border-border py-4 first:pt-0">
            <span className="grid size-10 shrink-0 place-items-center rounded-xs border border-foreground">
              <Briefcase className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{j.title}</p>
              <p className="text-sm">{j.company} · {j.place}</p>
              <p className="font-mono text-xs text-muted-foreground">{j.period}</p>
            </div>
            <Button variant="ghost" size="sm">Editar</Button>
            <Button variant="ghost" size="icon-sm" aria-label="Remover"><Trash2 /></Button>
          </li>
        ))}
      </ul>
      <Button variant="outline" className="mt-4 rounded-xs"><Plus /> Adicionar experiência</Button>
    </div>
  );
}

/** Live preview of the public header, the reason the edit page exists. */
export function Preview({ bio }: { bio: string }) {
  return (
    <div className="border border-foreground bg-background">
      <p className="border-b border-foreground px-3 py-1.5 font-mono text-[0.7rem] uppercase tracking-widest text-muted-foreground">Prévia do perfil</p>
      {/* biome-ignore lint/performance/noImgElement: lab */}
      <img src={SAMPLE.cover} alt="" className="h-24 w-full object-cover" />
      <div className="px-4 pb-4">
        {/* biome-ignore lint/performance/noImgElement: lab */}
        <img src={SAMPLE.avatar} alt="" className="-mt-8 size-16 rounded-xs border-2 border-background object-cover" />
        <p className="mt-2 font-sans text-lg font-bold leading-tight">{SAMPLE.name}</p>
        <p className="font-mono text-xs text-muted-foreground">@{SAMPLE.username}</p>
        <p className="mt-3 text-sm">{bio || <span className="text-muted-foreground">Sem bio.</span>}</p>
        <div className="mt-3 flex gap-2">
          {MAIN_NETWORKS.slice(0, 3).map((n) => (
            <span key={n.key} className="grid size-7 place-items-center rounded-xs border border-border"><NetworkIcon n={n} /></span>
          ))}
        </div>
      </div>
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

export function SectionBody({ id, bio, onBio }: { id: SectionId; bio: string; onBio: (v: string) => void }) {
  if (id === "images") return <ImagesSection />;
  if (id === "about") return <AboutSection bio={bio} onBio={onBio} />;
  if (id === "links") return <LinksSection />;
  return <ExperienceSection />;
}
