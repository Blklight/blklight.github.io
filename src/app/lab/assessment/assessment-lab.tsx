"use client";

import { useState } from "react";
import { Passport } from "@/components/assessment/passport";
import type { GradedTutorial } from "@/features/assessment/types";

const TITLES = [
  "HTML do zero",
  "React: estado e efeitos",
  "CSS Grid sem medo",
  "SQL na prática",
  "Git além do commit: rebase, bisect e como recuperar aquele trabalho que parecia perdido",
  "Testes que não quebram à toa",
  "Compiladores",
];
const PERCENTS = [100, 88, 79, 67, 52, 34, 12];

const ITEMS: GradedTutorial[] = TITLES.map((title, i) => ({
  documentId: `d${i}`,
  title,
  publishedAt: "2026-11-05T15:00:00Z",
  abstract:
    "Do primeiro exemplo ao que costuma dar errado, com exercícios em cada parte.",
  author: { name: "Bruno Lima", username: "feed_bruno" },
  href: i === 6 ? null : "/lab/tutorial",
  percent: PERCENTS[i],
  submittedAt: `2026-12-${22 - i * 2}T15:00:00Z`,
  attempts: (i % 3) + 1,
  levels: ["beginner", "intermediate", "advanced"],
  questions: { right: [9, 7, 7, 6, 6, 6, 3][i], total: 9 },
  own: {
    isPublic: i < 2,
    byLevel: [
      { level: "beginner", right: i === 6 ? 1 : 4, total: 4 },
      { level: "intermediate", right: i === 0 ? 3 : 2, total: 3 },
      { level: "advanced", right: i === 0 ? 2 : i < 3 ? 1 : 0, total: 2 },
    ],
    improve:
      i === 0
        ? []
        : [
            {
              topic: "Efeitos",
              questions: [
                {
                  question: "Quando a limpeza de um efeito roda?",
                  explanation:
                    "Ela não espera o componente sair da tela: também roda antes de cada nova execução do efeito.",
                },
              ],
            },
            {
              topic: null,
              questions: [
                {
                  question: "O que acontece ao mudar o estado duas vezes?",
                  explanation:
                    "As duas mudanças são agrupadas, então a tela não é desenhada duas vezes.",
                },
              ],
            },
          ],
    retryAt: i % 2 ? "2026-12-27T15:00:00Z" : null,
  },
}));

const PERSON = {
  name: "Ana Souza",
  username: "feed_ana",
  avatarUrl: null,
  joined: new Date("2026-03-10T12:00:00Z"),
};

export function AssessmentLab() {
  const [items, setItems] = useState(ITEMS);
  const setPublic = (documentId: string, isPublic: boolean) =>
    setItems((list) =>
      list.map((item) =>
        item.documentId === documentId && item.own
          ? { ...item, own: { ...item.own, isPublic } }
          : item,
      ),
    );
  const shown = items.filter((item) => item.own?.isPublic);

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
      <h1 className="font-mono text-sm uppercase tracking-wider">
        O dono do passaporte
      </h1>
      <Passport
        person={PERSON}
        items={items}
        isSelf
        onPublicChange={setPublic}
      />
      <h2 className="mt-6 font-mono text-sm uppercase tracking-wider">
        Quem visita (muda com a chave acima)
      </h2>
      <Passport
        person={PERSON}
        items={shown.map((item) => ({ ...item, own: null }))}
        isSelf={false}
      />
      <h2 className="mt-6 font-mono text-sm uppercase tracking-wider">
        Ainda vazio
      </h2>
      <Passport person={PERSON} items={[]} isSelf />
    </main>
  );
}
