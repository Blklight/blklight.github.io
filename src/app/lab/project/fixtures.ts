import type { PlateBand, PlateFrame, PlateImage, ProjectSheet } from "@/components/project/project-types";

// Lab only. The Blklight screens are real captures; the posters and wireframes are drawn here, so no image is someone else's.

export type Block =
  | { kind: "text"; heading?: string; paragraphs: string[] }
  | { kind: "gallery"; layout: "wide" | "2" | "3" | "carousel"; images: PlateImage[]; ratio?: string; frame?: PlateFrame }
  | { kind: "stats"; items: { value: string; label: string }[] }
  | { kind: "quote"; text: string; cite: string }
  | { kind: "code"; language: string; code: string }
  | { kind: "columns"; blocks: [Block, Block] };

export interface LabProject {
  key: string;
  label: string;
  title: string;
  abstract: string;
  author: string;
  cover: PlateImage;
  sheet: ProjectSheet;
  plates: { band: PlateBand; blocks: Block[] }[];
}

const svg = (body: string, w: number, h: number) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`)}`;

const FONT = `font-family="ui-monospace, Menlo, monospace"`;

/** A poster of the "Tipos Abertos" series: one color, one shape, one letter, the same type block. */
function poster(n: number, bg: string, ink: string, shape: string, letter: string, date: string) {
  return svg(
    `<rect width="600" height="800" fill="${bg}"/>${shape}
<text x="40" y="560" ${FONT} font-size="300" font-weight="700" fill="${ink}" letter-spacing="-12">${letter}</text>
<line x1="40" y1="620" x2="560" y2="620" stroke="${ink}" stroke-width="3"/>
<text x="40" y="670" ${FONT} font-size="40" font-weight="700" fill="${ink}">TIPOS ABERTOS</text>
<text x="40" y="712" ${FONT} font-size="22" fill="${ink}">festival de tipografia · ${date}</text>
<text x="560" y="760" ${FONT} font-size="22" fill="${ink}" text-anchor="end">${String(n).padStart(2, "0")}/06</text>`,
    600,
    800,
  );
}

const POSTERS: PlateImage[] = [
  { src: poster(1, "#ff6d00", "#1b1b1b", `<circle cx="420" cy="200" r="150" fill="#1b1b1b"/>`, "Aa", "12 mar"), alt: "Cartaz 1: laranja, círculo preto e as letras Aa", caption: "01 · Abertura" },
  { src: poster(2, "#1b1b1b", "#f4f4f4", `<rect x="300" y="60" width="240" height="380" fill="#ff29ff"/>`, "Gg", "13 mar"), alt: "Cartaz 2: preto, retângulo magenta e as letras Gg", caption: "02 · Oficina de letreiramento" },
  { src: poster(3, "#f2ff3a", "#1b1b1b", `<path d="M60 420 L300 60 L540 420 Z" fill="#1b1b1b"/>`, "Rr", "14 mar"), alt: "Cartaz 3: amarelo, triângulo preto e as letras Rr", caption: "03 · Mesa sobre tipos livres" },
  { src: poster(4, "#5b5bff", "#f4f4f4", `<circle cx="180" cy="220" r="140" fill="none" stroke="#f4f4f4" stroke-width="28"/><circle cx="400" cy="220" r="140" fill="none" stroke="#f4f4f4" stroke-width="28"/>`, "&amp;", "15 mar"), alt: "Cartaz 4: violeta, dois anéis brancos e o e-comercial", caption: "04 · Encontro de estúdios" },
  { src: poster(5, "#f4f4f4", "#1b1b1b", `<rect x="40" y="60" width="520" height="40" fill="#ff6d00"/><rect x="40" y="130" width="380" height="40" fill="#ff6d00"/><rect x="40" y="200" width="460" height="40" fill="#ff6d00"/><rect x="40" y="270" width="300" height="40" fill="#ff6d00"/>`, "Qq", "16 mar"), alt: "Cartaz 5: branco, faixas laranja e as letras Qq", caption: "05 · Feira de impressos" },
  { src: poster(6, "#ff29ff", "#1b1b1b", `<rect x="330" y="80" width="200" height="200" fill="#1b1b1b" transform="rotate(18 430 180)"/>`, "Zz", "17 mar"), alt: "Cartaz 6: magenta, quadrado preto girado e as letras Zz", caption: "06 · Encerramento" },
];

/** A low-fidelity phone screen for the UX case study. */
function wire(title: string, rows: string, accent = "#ff29ff") {
  return svg(
    `<rect width="390" height="780" fill="#f4f4f4"/>
<text x="28" y="112" ${FONT} font-size="26" font-weight="700" fill="#1b1b1b">${title}</text>
${rows}
<rect x="28" y="680" width="334" height="56" rx="6" fill="${accent}" stroke="#1b1b1b" stroke-width="3"/>`,
    390,
    780,
  );
}
const row = (y: number, w = 334, label = "") =>
  `<rect x="28" y="${y}" width="${w}" height="64" rx="6" fill="#fff" stroke="#1b1b1b" stroke-width="2"/>` +
  (label ? `<text x="44" y="${y + 40}" ${FONT} font-size="18" fill="#1b1b1b">${label}</text>` : `<rect x="44" y="${y + 24}" width="${w / 2}" height="14" fill="#c9c9c9"/>`);

const WIRES: PlateImage[] = [
  { src: wire("Vacinas", row(130, 334, "Gripe · disponível") + row(210, 334, "Covid · disponível") + row(290, 334, "Febre amarela") + row(370)), alt: "Tela 1: lista de vacinas disponíveis", caption: "Escolher a vacina" },
  { src: wire("Quando?", `<rect x="28" y="130" width="334" height="300" rx="6" fill="#fff" stroke="#1b1b1b" stroke-width="2"/>` + row(460, 160, "09:00") + `<rect x="202" y="460" width="160" height="64" rx="6" fill="#ff29ff" stroke="#1b1b1b" stroke-width="2"/>`), alt: "Tela 2: calendário e horários", caption: "Dia e horário, sem login" },
  { src: wire("Quem vai?", row(130, 334, "Eu") + row(210, 334, "Minha mãe, 71") + row(290, 334, "+ Outra pessoa")), alt: "Tela 3: escolher para quem é o agendamento", caption: "Agendar para outra pessoa" },
  { src: wire("Confirmado", `<circle cx="195" cy="250" r="80" fill="#ff29ff" stroke="#1b1b1b" stroke-width="4"/>` + row(380, 334, "Qui, 14 mar · 09:00") + row(460, 334, "UBS Vila Nova")), alt: "Tela 4: confirmação do agendamento", caption: "Confirmação que dá para mostrar na recepção" },
];

const IMG = (name: string) => `/lab/project/${name}.webp`;

export const PROJECTS: LabProject[] = [
  {
    key: "blklight",
    label: "Blklight",
    title: "Blklight",
    abstract: "Um hub criativo e de aprendizado onde cada texto é um objeto impresso que o autor desenha.",
    author: "Ultimate Mercer · 2018 a 2026",
    cover: { src: IMG("trilha"), alt: "Mesa da trilha no Blklight, com a capa da pasta e as folhas" },
    sheet: {
      role: "Design e desenvolvimento",
      year: "2018 – 2026",
      status: "inProgress",
      tools: ["Next.js", "React", "Fastify", "PostgreSQL", "Tailwind"],
      links: [
        { label: "blklight.dev", url: "https://blklight.dev" },
        { label: "Repositório", url: "https://github.com/Blklight" },
      ],
    },
    plates: [
      {
        band: { title: "O problema", tone: "papel", align: "left", size: "low" },
        blocks: [
          { kind: "text", paragraphs: [
            "Plataformas de escrita tratam todo texto do mesmo jeito: uma coluna, uma fonte, um botão de publicar. Para quem estuda design e desenvolvimento, isso apaga justamente o que se quer mostrar.",
            "O Blklight parte de outra ideia: a plataforma é a gráfica, e o autor desenha o que vai ser impresso. Artigos se leem, tutoriais se praticam, projetos se observam.",
          ] },
        ],
      },
      {
        band: { title: "O papel", tone: "amarelo", align: "left", size: "high" },
        blocks: [
          { kind: "gallery", layout: "wide", images: [{ src: IMG("leitura"), alt: "Tutorial aberto no papel, com sumário à esquerda", caption: "A leitura acontece num papel, com cabeçalho, assinatura e grifos." }] },
          { kind: "text", paragraphs: ["Cada documento escolhe papel, textura, cabeçalho e tipografia. A mesma página muda de clima sem mudar de estrutura."] },
        ],
      },
      {
        band: { title: "Telas", tone: "tinta", align: "left", size: "low" },
        blocks: [
          { kind: "gallery", layout: "2", frame: "browser", images: [
            { src: IMG("caderno"), alt: "Caderno com blocos coloridos de citação e nota", url: "blklight.dev/caderno", caption: "Caderno" },
            { src: IMG("trilha"), alt: "Mesa da trilha com capa e folhas", url: "blklight.dev/trails/nova", caption: "Mesa da trilha" },
            { src: IMG("editor"), alt: "Editor com a barra de formatação e o bloco de exercício", url: "blklight.dev/edit", caption: "Editor" },
            { src: IMG("leitura-escura"), alt: "Leitura no tema escuro", url: "blklight.dev/ana/tipos", caption: "Tema escuro" },
          ] },
        ],
      },
      {
        band: { title: "Sistema visual", tone: "violeta", align: "center", size: "high" },
        blocks: [
          { kind: "text", paragraphs: ["Monoespaçada na interface, serifada na leitura longa. Cores fortes só para o tipo de conteúdo: amarelo para artigos, laranja para tutoriais, magenta para projetos."] },
          { kind: "gallery", layout: "wide", images: [{ src: IMG("tipografia"), alt: "Comparação das fontes de leitura lado a lado", caption: "As fontes de leitura, na mesma medida do papel." }] },
        ],
      },
      {
        band: { title: "Arquitetura", tone: "papel", align: "left", size: "low" },
        blocks: [
          { kind: "columns", blocks: [
            { kind: "text", paragraphs: ["O documento é um JSON do editor. A mesma árvore vira papel na leitura, folha no dossiê e página no livro; cada tipo só muda a forma de mostrar.", "A leitura não guarda HTML: ela percorre a árvore e entrega cada parte ao seu componente, então um bloco novo só precisa de um nó e de quem o desenhe."] },
            { kind: "code", language: "ts", code: "// A leitura divide o documento em partes: texto, código, exercícios…\nexport function documentParts(content: JSONContent) {\n  return content.content?.map(toPart) ?? [];\n}" },
          ] },
        ],
      },
      {
        band: { title: "Resultado", tone: "magenta", align: "left", size: "high", imageUrl: IMG("caderno") },
        blocks: [
          { kind: "stats", items: [
            { value: "85,5", label: "Nota no questionário SUS" },
            { value: "3", label: "Tipos de documento" },
            { value: "12", label: "Apps na plataforma" },
          ] },
        ],
      },
    ],
  },
  {
    key: "cartazes",
    label: "Cartazes",
    title: "Tipos Abertos",
    abstract: "Seis cartazes para um festival de tipografia livre: uma cor, uma forma e um par de letras por dia.",
    author: "Ana Ribeiro · 2025",
    cover: { src: POSTERS[0].src, alt: POSTERS[0].alt },
    sheet: {
      role: "Design gráfico",
      client: "Festival Tipos Abertos",
      year: "2025",
      status: "done",
      tools: ["Illustrator", "Risografia"],
    },
    plates: [
      {
        band: { title: "A série", tone: "laranja", align: "left", size: "high" },
        blocks: [{ kind: "gallery", layout: "carousel", ratio: "3 / 4", images: POSTERS }],
      },
      {
        band: { title: "Grade", tone: "tinta", align: "center", size: "low" },
        blocks: [
          { kind: "text", paragraphs: ["Todos os cartazes dividem a mesma grade: a forma ocupa o terço de cima, o par de letras o meio, e o bloco de texto nunca sai do lugar. Só a cor e a forma mudam."] },
          { kind: "gallery", layout: "3", ratio: "3 / 4", images: POSTERS.slice(0, 3) },
        ],
      },
      {
        band: { title: "Na rua", tone: "papel", align: "left", size: "low" },
        blocks: [
          { kind: "quote", text: "Dava para saber o dia do festival pela cor do muro.", cite: "Visitante, no último dia" },
          { kind: "gallery", layout: "2", ratio: "3 / 4", images: POSTERS.slice(3) },
        ],
      },
    ],
  },
  {
    key: "ux",
    label: "Estudo de UX",
    title: "Vacina sem fila",
    abstract: "Um agendamento de vacinas para a unidade de saúde do bairro, feito com quem mais esperava na fila.",
    author: "Carla Duarte · 2025",
    cover: { src: WIRES[1].src, alt: WIRES[1].alt },
    sheet: {
      role: "Pesquisa e design de interação",
      client: "UBS Vila Nova (projeto acadêmico)",
      year: "2025",
      status: "done",
      tools: ["Figma", "Entrevistas", "Teste com usuários"],
    },
    plates: [
      {
        band: { title: "O problema", tone: "papel", align: "left", size: "low" },
        blocks: [
          { kind: "text", paragraphs: ["A unidade abria às sete, e a fila começava às cinco. Quem trabalhava fora não conseguia vacinar, e quem cuidava de um idoso passava a manhã esperando por dois."] },
          { kind: "quote", text: "Eu venho por ela e por mim. Se a senha acaba, volto amanhã.", cite: "Filha de paciente, 44 anos" },
        ],
      },
      {
        band: { title: "Pesquisa", tone: "azul", align: "left", size: "high" },
        blocks: [
          { kind: "stats", items: [
            { value: "14", label: "Entrevistas na fila" },
            { value: "2h10", label: "Espera média" },
            { value: "6 de 10", label: "Vinham por outra pessoa" },
          ] },
          { kind: "text", heading: "O que mudou o projeto", paragraphs: ["Quase todos agendariam por outra pessoa. O fluxo deixou de começar pelo login e passou a começar pela vacina."] },
        ],
      },
      {
        band: { title: "Protótipos", tone: "magenta", align: "left", size: "low" },
        blocks: [{ kind: "gallery", layout: "carousel", frame: "iphone", images: WIRES }],
      },
      {
        band: { title: "Resultado", tone: "tinta", align: "center", size: "high" },
        blocks: [
          { kind: "stats", items: [
            { value: "1min40", label: "Para agendar, no teste" },
            { value: "9 de 10", label: "Concluíram sem ajuda" },
          ] },
          { kind: "quote", text: "Agora eu marco o dela e o meu no mesmo horário.", cite: "A mesma filha, no teste" },
        ],
      },
    ],
  },
];
