import Link from "next/link";
import GrainVsPaperLab from "@/components/GrainVsPaperLab";

const LABS = [
  { href: "/lab/cards", label: "Cards" },
  { href: "/lab/badge", label: "Crachás" },
  { href: "/lab/article", label: "Artigo" },
  { href: "/lab/signature", label: "Assinatura" },
  { href: "/lab/typography", label: "Tipografia" },
  { href: "/lab/article-format", label: "Formatação de artigos" },
  { href: "/lab/code-block", label: "Bloco de código" },
  { href: "/lab/dossier", label: "Dossiê" },
  { href: "/lab/dossier/covers", label: "Dossiê · capas" },
  { href: "/lab/dossier/anatomy", label: "Dossiê · anatomia" },
  { href: "/lab/trail-desk", label: "Mesa da trilha" },
  { href: "/lab/tutorial", label: "Tutorial" },
  { href: "/lab/polls", label: "Enquete" },
  { href: "/lab/project", label: "Projeto" },
  { href: "/lab/project/editor", label: "Editor de projeto" },
  { href: "/lab/reader-actions", label: "Ações do leitor" },
  { href: "/lab/reader-toc", label: "Sumário" },
  { href: "/lab/author-card", label: "Bloco do autor" },
  { href: "/lab/filters", label: "Filtros" },
  { href: "/lab/profile-edit", label: "Perfil e conta" },
  { href: "/lab/profile", label: "Perfil público" },
  { href: "/lab/notebook", label: "Caderno" },
];

export default function LabPage() {
  return (
    <div className="py-10">
      <nav aria-label="Labs" className="mb-10 flex justify-center gap-6">
        {LABS.map((lab) => (
          <Link
            key={lab.href}
            href={lab.href}
            className="font-mono text-sm uppercase tracking-wider underline-offset-4 hover:underline"
          >
            {lab.label}
          </Link>
        ))}
      </nav>
      <h1 className="mb-2 text-center text-2xl font-semibold tracking-tight">
        FilmGrain vs Paper
      </h1>
      <p className="mb-8 text-center text-sm text-neutral-500">
        Mesma imagem / mesmo texto — só muda o efeito
      </p>
      <GrainVsPaperLab />
    </div>
  );
}
