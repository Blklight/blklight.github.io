import type { TreeNode } from "@/features/notebook/tree-model";

export type LabPage = TreeNode & { excerpt: string; edited: string };

export const PAGES: LabPage[] = [
  { id: "tcc", title: "TCC", parentId: null, excerpt: "Tudo que entra no trabalho de conclusão.", edited: "hoje" },
  { id: "tcc-ref", title: "Referencial teórico", parentId: "tcc", excerpt: "Brutalismo web, padronização e usabilidade.", edited: "ontem" },
  { id: "tcc-ref-brut", title: "Brutalismo controlado", parentId: "tcc-ref", excerpt: "Onde a fuga do padrão para de ajudar quem lê.", edited: "3 dias" },
  { id: "tcc-ref-sus", title: "Escala SUS", parentId: "tcc-ref", excerpt: "Questionário de 10 itens, nota de 0 a 100.", edited: "1 sem." },
  { id: "tcc-met", title: "Metodologia", parentId: "tcc", excerpt: "Pesquisa aplicada com protótipo e teste com usuários.", edited: "2 sem." },
  { id: "rust", title: "Estudos de Rust", parentId: null, excerpt: "Anotações do livro e exercícios.", edited: "hoje" },
  { id: "rust-own", title: "Ownership e borrowing", parentId: "rust", excerpt: "Cada valor tem um dono; empréstimos não podem durar mais que ele.", edited: "hoje" },
  { id: "rust-life", title: "Lifetimes", parentId: "rust", excerpt: "Anotações de tempo de vida explicam ao compilador quanto dura uma referência.", edited: "5 dias" },
  { id: "ideias", title: "Caixa de ideias", parentId: null, excerpt: "Coisas soltas para organizar depois.", edited: "1 mês" },
];

export const BACKLINKS = [
  { from: "Metodologia", text: "o protótipo segue o que está em [[Brutalismo controlado]] para os cards do feed" },
  { from: "Caixa de ideias", text: "testar [[Brutalismo controlado]] também no leitor de livros" },
];

export const SOURCES = [
  {
    doc: "Padrões que deixam a web igual",
    author: "Ana Ribeiro",
    type: "article" as const,
    quote: "Quando todo site usa o mesmo grid, a identidade passa a morar só no logotipo.",
    body: [
      "Abra dez sites de agências e conte quantos começam com a mesma faixa: logo à esquerda, menu à direita, um título grande sobre uma foto. O padrão chegou porque funciona, e ficou porque ninguém quer ser o site que confunde.",
      "Quando todo site usa o mesmo grid, a identidade passa a morar só no logotipo. Tire o logo e as marcas se misturam; o leitor não sabe mais onde está.",
      "Isso não é um argumento contra o grid. É um argumento para decidir onde ele manda e onde ele cede: a navegação pode ser previsível, a página não precisa ser.",
      "O brutalismo web nasceu desse cansaço. Ele erra quando confunde identidade com dificuldade de uso.",
    ],
    note: "Bom para abrir o capítulo 2.",
  },
  {
    doc: "Testes de usabilidade sem laboratório",
    author: "Caio Mendes",
    type: "tutorial" as const,
    quote: "Cinco pessoas encontram a maior parte dos problemas graves de uma tela.",
    body: [
      "Você não precisa de um laboratório com espelho falso para testar uma tela. Precisa de uma tarefa clara, de alguém que nunca viu o produto e de silêncio enquanto essa pessoa tenta.",
      "Cinco pessoas encontram a maior parte dos problemas graves de uma tela. Depois da quinta, os tropeços começam a se repetir e o tempo rende mais corrigindo do que observando.",
      "Grave a sessão, anote onde a pessoa parou e o que ela disse em voz alta. No fim, aplique a escala SUS para ter um número que dá para comparar entre versões.",
    ],
    note: undefined,
  },
  {
    doc: "Diário de um sistema de design",
    author: "Lia Duarte",
    type: "project" as const,
    quote: "Toda regra nova entrou com um exemplo que a quebrava.",
    body: [
      "O sistema começou com doze componentes e um documento de regras. Em seis meses as regras viraram quarenta, e metade delas ninguém lembrava por quê.",
      "Toda regra nova entrou com um exemplo que a quebrava. Se o exemplo não existia, a regra não era necessária ainda.",
      "Esse critério cortou o documento pela metade e devolveu ao time a confiança de que cada regra tinha uma razão visível.",
    ],
    note: "Citar na conclusão.",
  },
];

export const NOTES = [
  { id: "nota-0", title: "Nota", color: "azul" as const, body: "Perguntar à orientadora se o capítulo 2 pode abrir com essa citação." },
  { id: "nota-1", title: "Para revisar", color: "violeta" as const, body: "Conferir a data do diário antes de citar." },
];

export const OUTLINE = ["Ideia central", "Onde o padrão ajuda", "Onde ele atrapalha", "Exemplo em código"];

export const CELLS = [
  { kind: "text", body: "Medir a nota SUS de cada participante: itens ímpares somam (nota − 1), itens pares somam (5 − nota)." },
  {
    kind: "code",
    lang: "python",
    body: "def sus(respostas):\n    total = sum(r - 1 if i % 2 == 0 else 5 - r\n                for i, r in enumerate(respostas))\n    return total * 2.5\n\nsus([4, 2, 5, 1, 4, 2, 5, 1, 4, 2])",
    output: "85.0",
  },
  { kind: "text", body: "Acima de 68 é considerado acima da média. O protótipo ficou em 85." },
  { kind: "code", lang: "python", body: "notas = [85.0, 72.5, 90.0, 67.5, 80.0]\nsum(notas) / len(notas)", output: "79.0" },
] as const;
