"use client";

import { useState } from "react";
import { PollCard } from "@/components/polls/poll-block";
import type { PollResult } from "@/features/polls/api";
import type { Poll } from "@/features/polls/poll-node";

const POLL: Poll = {
  id: "p",
  question: "Qual biblioteca você usa mais no dia a dia?",
  options: [
    { id: "a", label: "React" },
    { id: "b", label: "Vue" },
    { id: "c", label: "Svelte, Solid ou outra mais nova que essas duas" },
  ],
  multiple: false,
  closed: false,
};
const OPEN: PollResult = {
  pollId: "p",
  closed: false,
  totalVotes: 21,
  myVote: [],
  counts: null,
};
const COUNTS = { a: 13, b: 6, c: 2 };

function Playable({ poll }: { poll: Poll }) {
  const [result, setResult] = useState(OPEN);
  return (
    <PollCard
      poll={poll}
      result={result}
      onVote={async (myVote) => {
        const counts: Record<string, number> = { ...COUNTS };
        for (const id of myVote) counts[id] += 1;
        setResult({ ...OPEN, totalVotes: 22, myVote, counts });
      }}
    />
  );
}

const still = { poll: POLL, onVote: async () => {} };
const STATES = [
  ["Uma opção (vote para ver)", <Playable key="s" poll={POLL} />],
  [
    "Várias opções (vote para ver)",
    <Playable key="m" poll={{ ...POLL, multiple: true }} />,
  ],
  [
    "Já votou",
    <PollCard
      key="v"
      {...still}
      result={{ ...OPEN, myVote: ["a"], counts: COUNTS }}
    />,
  ],
  [
    "O autor, sem votar",
    <PollCard key="au" {...still} result={{ ...OPEN, counts: COUNTS }} />,
  ],
  [
    "Encerrada",
    <PollCard
      key="c"
      {...still}
      result={{ ...OPEN, closed: true, counts: COUNTS }}
    />,
  ],
  [
    "Sem login",
    <PollCard key="l" {...still} result={OPEN} signInHref="/auth" />,
  ],
  [
    "Falha ao votar",
    <PollCard
      key="f"
      poll={POLL}
      result={{ ...OPEN, totalVotes: 0 }}
      onVote={() => Promise.reject(new Error("lab"))}
    />,
  ],
  [
    "Falha ao carregar",
    <PollCard key="e" {...still} result={undefined} onRetry={() => {}} />,
  ],
] as const;

export function PollsLab() {
  return (
    <main className="mx-auto grid max-w-6xl gap-x-10 gap-y-6 px-4 py-10 lg:grid-cols-2">
      {STATES.map(([label, card]) => (
        <section key={label}>
          <h2 className="font-mono text-sm uppercase tracking-wider">
            {label}
          </h2>
          {card}
        </section>
      ))}
    </main>
  );
}
