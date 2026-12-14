import type { DocumentCard, ProfilePublic } from "@/types/api.types";

export const PROFILE: ProfilePublic = {
  username: "ultimate",
  displayName: "Ultimate Mercer",
  bio: "Escritor e desenvolvedor. Construo o Blklight, uma prensa aberta para quem escreve, ensina e mostra o que faz.",
  bioPrivate: null,
  avatarUrl: "/avatar.png",
  coverUrl: "/blklight-seo.jpg",
  coverSettings: { filter: "uv-gold" },
  socialLinks: {
    website: "https://ultimatemercer.com",
    github: "ultimatemercer",
    bluesky: "ultimate.bsky.social",
    youtube: "ultimatemercer",
  },
  experiences: [
    { title: "Desenvolvedor front-end", company: "Blklight", location: "Remoto", start: "2024-03", end: null, description: "Editor, leitor e o design system da plataforma." },
    { title: "Designer de interfaces", company: "Estúdio Prensa", location: "São Paulo", start: "2021-01", end: "2024-02", description: null },
    { title: "Revisor", company: "Editora Margem", location: null, start: "2018-06", end: "2020-12", description: null },
  ],
  isPrivate: false,
  isFollowing: null,
  followStatus: null,
  createdAt: "2026-10-01T00:00:00.000Z",
  isSelf: true,
  followersCount: 128,
  followingCount: 41,
};

const author = { username: "ultimate", displayName: "Ultimate Mercer", avatarUrl: "/avatar.png" };

const doc = (id: string, fields: Partial<DocumentCard>): DocumentCard => ({
  id,
  title: "Escrever é voltar ao começo",
  abstract: "Notas sobre revisar sem medo.",
  coverImageUrl: "/blklight-seo.jpg",
  slug: id,
  typeName: "article",
  publishedAt: "2026-11-20T12:00:00.000Z",
  author,
  authorship: { publicIdentifier: "PLT-A1B2C3" },
  likesCount: 12,
  category: null,
  tags: [],
  organization: null,
  style: { typography: "serif", paperStyle: null, paperTexture: null },
  ...fields,
});

export const DOCS: DocumentCard[] = [
  doc("p-1", { title: "Escrever é voltar ao começo: notas sobre revisar sem medo", style: { typography: "serif", paperStyle: null, paperTexture: null, coverSettings: { print: "engraving", filter: "duo-sepia" } } }),
  doc("p-2", { typeName: "tutorial", title: "Como montar um timbre que aguenta qualquer papel", abstract: "Cabeçalho, rodapé e assinatura, testados no claro e no escuro.", coverImageUrl: "/badges/holo-bg.jpg", likesCount: 248, style: { typography: "sans", paperStyle: { bg: "#f4ecd8" }, paperTexture: { type: "dots", size: 18, opacity: 0.2 } } }),
  doc("p-3", { typeName: "project", title: "Blklight", abstract: null, coverImageUrl: null, likesCount: 3, style: { typography: "sans", paperStyle: { bg: "#1d1d1d" }, paperTexture: { type: "grid", size: 24, opacity: 0.15 } } }),
  doc("p-4", { title: "Do rascunho à leitura pública", abstract: "O ciclo de vida de um documento no Blklight.", coverImageUrl: "/avatar.png", likesCount: 31 }),
  doc("p-5", { typeName: "tutorial", title: "Filtros de capa em duas tintas", abstract: null, coverImageUrl: "/ultimate-mercer-logo.jpg", likesCount: 9, style: { typography: "mono", paperStyle: null, paperTexture: null } }),
  doc("p-6", { title: "O que um selo prova", abstract: "Carimbo de tempo, chave e folha de registro, sem jargão.", coverImageUrl: null, likesCount: 57 }),
];
