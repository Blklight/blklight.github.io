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
      <div className="grid max-w-md gap-3">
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
      <ul className="max-w-md divide-y divide-border border-y border-border">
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
    body: <Button variant="destructive" className="rounded-xs">Excluir minha conta</Button>,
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

/** A: label and lead in a left column, control on the right, 1px ink rules between. */
function Ruled({ sheet = false }: { sheet?: boolean }) {
  return (
    <div className={cn(sheet && "background-texture border border-foreground bg-light px-6 dark:bg-dark book:bg-sepia")}>
      {BLOCKS.map((b) => (
        <section
          key={b.title}
          className={cn(
            "grid gap-4 border-t py-7 first:border-t-0 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-10",
            sheet ? "border-border" : "border-foreground first:border-t",
          )}
        >
          <div>
            <h2 className={cn("font-mono text-sm font-bold uppercase tracking-wider", b.danger && "text-destructive")}>{b.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{b.lead}</p>
          </div>
          <div className="md:pt-0.5">{b.body}</div>
        </section>
      ))}
    </div>
  );
}

/** B: one printed form; each setting is a row of ruled cells. */
function Form() {
  return (
    <div className="background-texture border border-foreground bg-light dark:bg-dark book:bg-sepia">
      <div className="letterhead-grain-noise flex items-center justify-between bg-foreground px-4 py-2 font-mono text-xs uppercase tracking-widest text-background">
        <span>Ficha de conta · segurança</span>
        <span>@{SAMPLE.username}</span>
      </div>
      {BLOCKS.map((b, i) => (
        <section key={b.title} className="grid border-t border-foreground first-of-type:border-t-0 md:grid-cols-[14rem_minmax(0,1fr)]">
          <div className={cn("border-foreground p-4 md:border-r", b.danger ? "bg-destructive/10" : "bg-muted/60")}>
            <p className="font-mono text-xs text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</p>
            <h2 className={cn("mt-1 font-mono text-sm font-bold uppercase tracking-wider", b.danger && "text-destructive")}>{b.title}</h2>
            <p className="mt-1 text-xs text-muted-foreground">{b.lead}</p>
          </div>
          <div className="p-4">{b.body}</div>
        </section>
      ))}
    </div>
  );
}

export function AccountVariant({ kind }: { kind: "ruled" | "sheet" | "form" }) {
  return (
    <div className="grid gap-12 md:grid-cols-[14rem_minmax(0,1fr)]">
      <Nav />
      <div className="max-w-5xl">
        <Title />
        {kind === "form" ? <Form /> : <Ruled sheet={kind === "sheet"} />}
      </div>
    </div>
  );
}
