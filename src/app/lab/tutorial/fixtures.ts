import type { DocumentFull } from "@/types/api.types";
import type { AuthorExercise } from "@/types/api/exercises";

const p = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });
const h = (text: string) => ({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text }] });

export const TUTORIAL: DocumentFull = {
  id: "lab-tutorial",
  title: "Introdução ao React: componentes e props",
  abstract: "Para quem já sabe HTML e quer montar o primeiro componente.",
  coverImageUrl: null,
  slug: "introducao-ao-react",
  typeName: "tutorial",
  publishedAt: "2026-12-01T12:00:00.000Z",
  updatedAt: "2026-12-01T12:00:00.000Z",
  author: { username: "ultimate", displayName: "Ultimate Mercer", avatarUrl: "/avatar.png" },
  style: { typography: "serif", paperStyle: null, paperTexture: null, coverSettings: null, documentHeader: null, documentFooter: null, documentSignature: null },
  authorship: null,
  likes: { likesCount: 12, likedByMe: null },
  category: null,
  tags: [],
  organization: null,
  content: {
    type: "doc",
    content: [
      p("O React monta uma interface a partir de pequenas peças, os componentes. Cada um cuida de uma parte da tela e pode ser usado quantas vezes for preciso."),
      h("O que é um componente"),
      p("Um componente é uma função que devolve o que deve aparecer. Você descreve o resultado, e o React cuida de atualizar só o que mudou."),
      { type: "codeBlock", attrs: { language: "tsx", filename: "BemVindo.tsx" }, content: [{ type: "text", text: "export function BemVindo() {\n  return <h1>Olá, seja bem-vindo ao React!</h1>;\n}" }] },
      { type: "exercises", attrs: { exerciseId: "e2" } },
      p("O nome começa com letra maiúscula. É assim que o React separa um componente seu de uma etiqueta comum do HTML."),
      h("Passando dados com props"),
      p("Props são os argumentos do componente. Quem usa a peça escolhe os valores, e a peça só os mostra. O mesmo componente serve para pessoas, produtos ou mensagens diferentes."),
      p("Uma regra ajuda a evitar confusão: o componente lê as props, mas nunca as altera. Quando um valor precisa mudar com o uso, ele vira estado."),
      h("Juntando as peças"),
      p("Componentes podem usar outros componentes. Uma página costuma ser uma árvore deles, da moldura geral até o menor botão."),
      p("Com isso você já tem a teoria necessária para os exercícios ao lado."),
    ],
  },
};

export const EXERCISES: AuthorExercise[] = [
  {
    id: "e1",
    level: "beginner",
    type: "quiz",
    data: {
      question: "O que aparece na tela com este código?",
      code: { language: "tsx", text: "function Saudacao({ nome }) {\n  return <p>Olá, {nome}!</p>;\n}\n\n<Saudacao nome=\"Alice\" />" },
      options: ["Olá, nome!", "Olá, Alice!", "Olá, {nome}!", "Nada: falta o estado"],
      correctIndex: 1,
      explanations: [
        "As chaves trocam a palavra pelo valor: {nome} vira o que foi passado em nome.",
        "O valor de nome chega como prop e entra no lugar de {nome}.",
        "As chaves não aparecem na tela. Dentro do JSX, elas marcam um valor de JavaScript.",
        "Props bastam para mostrar um texto. O estado só é preciso quando o valor muda com o uso.",
      ],
    },
  },
  {
    id: "e2",
    level: "beginner",
    type: "quiz",
    data: {
      question: "Por que o nome de um componente começa com letra maiúscula?",
      options: [
        "É só um costume, sem efeito no código",
        "Para o React não confundi-lo com uma etiqueta do HTML",
        "Para o componente poder receber props",
      ],
      correctIndex: 1,
      explanations: [
        "Faz diferença: com letra minúscula, o React procura uma etiqueta do HTML com esse nome.",
        "Letra minúscula é etiqueta do HTML, letra maiúscula é um componente seu.",
        "Qualquer componente recebe props. O nome não muda isso.",
      ],
    },
  },
  {
    id: "e3",
    level: "intermediate",
    type: "practice",
    data: {
      prompt: "Crie um componente Perfil que receba um nome e mostre “Olá, meu nome é …”.\n\nDepois, use-o três vezes, com nomes diferentes.",
      code: { language: "tsx", text: "function Perfil({ nome }) {\n  // escreva aqui\n}" },
      result: "Olá, meu nome é Julian!\nOlá, meu nome é Alice!\nOlá, meu nome é Carlos!",
    },
  },
];
