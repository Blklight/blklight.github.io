"use client";

import { ArrowUpRight, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { NetworkIcon, MAIN_NETWORKS, SAMPLE } from "./parts";

type Block = {
  title: string;
  lead: string;
  danger?: boolean;
  body: React.ReactNode;
};

const github = MAIN_NETWORKS[1];

const BLOCKS: Block[] = [
  {
    title: "Senha",
    lead: "Ao trocar, as outras sessões são encerradas. Esta continua.",
    body: (
      <div className="grid w-full max-w-md gap-3">
        <Input type="password" aria-label="Senha atual" placeholder="Senha atual" />
        <Input type="password" aria-label="Nova senha" placeholder="Nova senha" />
        <Input type="password" aria-label="Repita a nova senha" placeholder="Repita a nova senha" />
        <Button className="w-fit rounded-xs">Trocar senha</Button>
      </div>
    ),
  },
  {
    title: "Logins vinculados",
    lead: "Entre com GitHub ou Google além da senha.",
    body: (
      <ul className="w-full max-w-lg divide-y divide-border border-y border-border">
        {["GitHub", "Google"].map((name) => (
          <li key={name} className="flex items-center justify-between py-3">
            <span className="flex items-center gap-2 text-sm">
              {name === "GitHub" && <NetworkIcon n={github} />}
              {name} <span className="text-muted-foreground">· não vinculado</span>
            </span>
            <Button variant="outline" size="sm" className="rounded-xs">Vincular</Button>
          </li>
        ))}
      </ul>
    ),
  },
  {
    title: "Perfil privado",
    lead: "Só quem você aprova vê seus documentos, bio e experiência.",
    body: <Switch aria-label="Perfil privado" />,
  },
  {
    title: "Sessão",
    lead: "Sair deste navegador.",
    body: (
      <Button variant="outline" className="rounded-xs"><LogOut /> Sair desta conta</Button>
    ),
  },
  {
    title: "Excluir conta",
    lead: "Seu perfil e seus documentos deixam de aparecer. Não dá para desfazer por aqui.",
    danger: true,
    body: (
      <Button className="rounded-xs border border-white bg-white text-crimson-600 hover:bg-white/90">
        Excluir minha conta
      </Button>
    ),
  },
];

const NAV = [
  ["Conta", ["Segurança", "Privacidade"]],
  ["Plataforma", ["Preferências", "Apps"]],
] as const;

function Nav() {
  return (
    <aside className="hidden md:block">
      <div className="flex items-center gap-3 border-b-2 border-foreground pb-4">
        {/* biome-ignore lint/performance/noImgElement: lab */}
        <img src={SAMPLE.avatar} alt="" className="size-10 rounded-xs object-cover" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{SAMPLE.name}</p>
          <p className="font-mono text-xs text-muted-foreground">@{SAMPLE.username}</p>
        </div>
      </div>
      {NAV.map(([group, items]) => (
        <div key={group} className="mt-5">
          <p className="mb-1 px-3 font-mono text-[0.7rem] uppercase tracking-widest text-muted-foreground">{group}</p>
          {items.map((item, i) => (
            <p
              key={item}
              className={cn(
                "rounded-xs px-3 py-1.5 text-sm",
                group === "Conta" && i === 0 ? "bg-foreground font-medium text-background" : "text-muted-foreground",
              )}
            >
              {item}
            </p>
          ))}
        </div>
      ))}
      <p className="mt-6 flex items-center justify-between border-t border-border px-3 pt-4 text-sm">
        Editar perfil público <ArrowUpRight className="size-4" />
      </p>
    </aside>
  );
}

function Title() {
  return (
    <header className="mb-8">
      <h1 className="font-mono text-4xl font-bold uppercase leading-[0.95] tracking-tight md:text-5xl">Segurança</h1>
      <p className="mt-2 text-sm text-muted-foreground">Senha, logins vinculados, privacidade e sessão.</p>
    </header>
  );
}

/** B: one printed form; each setting is a row of ruled cells. */
function Form() {
  return (
    <div className="background-texture border-2 border-foreground bg-light dark:bg-dark book:bg-sepia">
      <div className="letterhead-grain-noise letterhead-grain-overlay flex items-center justify-between bg-foreground px-5 py-2.5 font-mono text-xs uppercase tracking-widest text-background">
        <span>Ficha de conta · segurança</span>
        <span>@{SAMPLE.username}</span>
      </div>
      {BLOCKS.map((b, i) => (
        <section
          key={b.title}
          className={cn(
            "grid border-t md:grid-cols-[15rem_minmax(0,1fr)]",
            b.danger
              ? "border-crimson-600 bg-crimson-600 text-white"
              : "border-foreground",
          )}
        >
          <div
            className={cn(
              "p-5 md:border-r",
              b.danger ? "border-white/30" : "border-foreground bg-muted/60",
            )}
          >
            <p className={cn("font-mono text-xs tabular-nums", b.danger ? "text-white/80" : "text-muted-foreground")}>
              {String(i + 1).padStart(2, "0")}
            </p>
            <h2 className="mt-1 font-mono text-sm font-bold uppercase tracking-wider">{b.title}</h2>
            <p className={cn("mt-1.5 text-xs leading-relaxed", b.danger ? "text-white/85" : "text-muted-foreground")}>
              {b.lead}
            </p>
          </div>
          <div className="flex flex-col items-start justify-center p-5">{b.body}</div>
        </section>
      ))}
    </div>
  );
}

export function AccountVariant() {
  return (
    <div className="grid gap-12 md:grid-cols-[14rem_minmax(0,1fr)]">
      <Nav />
      <div className="max-w-5xl">
        <Title />
        <Form />
      </div>
    </div>
  );
}
