import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { I18nProvider } from "@/components/i18n-provider";
import { QueryProvider } from "@/components/query-provider";
import { ExercisesAuthorPanel } from "@/components/tutorial/exercises-author-panel";
import {
  PracticeBlock,
  PracticeEnd,
} from "@/components/tutorial/practice-entry";
import { TutorialReader } from "@/components/tutorial/tutorial-reader";
import type { ExerciseBlock } from "@/features/tutorial/blocks";
import type {
  AuthorExercise,
  PlayableExercise,
  Verdict,
} from "@/types/api/exercises";

const QUIZ: PlayableExercise = {
  id: "q",
  type: "quiz",
  level: "beginner",
  data: { question: "Qual é a certa?", options: ["Uma", "Outra"] },
};
const PRACTICE: PlayableExercise = {
  id: "p",
  type: "practice",
  level: "advanced",
  data: { prompt: "Faça o perfil", result: "Olá!" },
};

const block = (title: string, ...ids: string[]): ExerciseBlock => ({
  key: `${title}${ids}`,
  ids,
  title,
});

const wrap = (ui: React.ReactNode) =>
  render(
    <I18nProvider>
      <QueryProvider>{ui}</QueryProvider>
    </I18nProvider>,
  );

function renderReader(
  props: Partial<React.ComponentProps<typeof TutorialReader>> = {},
) {
  const onSubmit = vi.fn(
    async (
      _id: string,
      answer: { type: string; answerIndex?: number },
    ): Promise<Verdict> =>
      answer.type === "practice"
        ? { isCorrect: true }
        : answer.answerIndex === 1
          ? { isCorrect: true, explanation: "Porque sim." }
          : { isCorrect: false, explanation: "Porque não." },
  );
  wrap(
    <TutorialReader
      documentId="d"
      exercises={[QUIZ, PRACTICE]}
      blocks={[]}
      onSubmit={onSubmit}
      onClear={async () => {}}
      {...props}
    >
      <p>A teoria</p>
      {props.blocks?.map((b) => (
        <PracticeBlock key={b.key} block={b} />
      ))}
      <PracticeEnd />
    </TutorialReader>,
  );
  return onSubmit;
}

const open = async () => {
  const [button] = screen.getAllByRole("button", { name: /praticar/i });
  await userEvent.click(button);
  return button;
};

describe("TutorialReader", () => {
  it("opens the exercises beside the text and gives the focus back on Escape", async () => {
    renderReader();
    expect(screen.queryByRole("region", { name: "Exercícios" })).toBeNull();

    expect(screen.getByText("Iniciante a Avançado")).toBeVisible();
    const button = await open();
    expect(screen.getByRole("region", { name: "Exercícios" })).toHaveFocus();
    expect(screen.getByText("A teoria")).toBeVisible();

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("region", { name: "Exercícios" })).toBeNull();
    expect(button).toHaveFocus();
  });

  it("lets a wrong answer be tried again until the right one", async () => {
    const onSubmit = renderReader();
    await open();

    await userEvent.click(screen.getByRole("radio", { name: /uma/i }));
    await userEvent.click(screen.getByRole("button", { name: "Responder" }));
    expect(await screen.findByText("Porque não.")).toBeVisible();
    expect(screen.queryByText("Porque sim.")).toBeNull();
    expect(screen.getByText(/tente de novo/i)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Responder" })).toBeNull();
    expect(screen.getByRole("radio", { name: /uma/i })).toHaveFocus();

    await userEvent.click(screen.getByRole("radio", { name: /outra/i }));
    await userEvent.click(screen.getByRole("button", { name: "Responder" }));
    expect(await screen.findByText("Porque sim.")).toBeVisible();
    expect(screen.queryByText("Porque não.")).toBeNull();
    expect(onSubmit).toHaveBeenLastCalledWith("q", {
      type: "quiz",
      answerIndex: 1,
    });

    const next = screen.getByRole("button", { name: "Próximo exercício" });
    expect(next).toHaveFocus();
    await userEvent.click(next);
    expect(screen.getByRole("article")).toHaveTextContent("Faça o perfil");
  });

  it("shows a solved quiz with its answer and the way back to the text", async () => {
    renderReader({
      exercises: [
        {
          ...QUIZ,
          solved: true,
          data: {
            question: "Qual é a certa?",
            options: ["Uma", "Outra"],
            correctIndex: 1,
            explanations: ["Porque não.", "Porque sim."],
          },
        },
      ],
    });
    await open();
    expect(screen.getByText("Porque sim.")).toBeVisible();

    await userEvent.click(screen.getByRole("button", { name: "Refazer" }));
    expect(screen.queryByText("Porque sim.")).toBeNull();
    expect(screen.getByRole("article")).toHaveTextContent("Resolvido");
    expect(screen.getByRole("radio", { name: /uma/i })).toHaveFocus();
    await userEvent.click(screen.getByRole("radio", { name: /outra/i }));
    await userEvent.click(screen.getByRole("button", { name: "Responder" }));
    expect(await screen.findByText("Porque sim.")).toBeVisible();

    await userEvent.click(
      screen.getByRole("button", { name: "Voltar ao texto" }),
    );
    expect(screen.queryByRole("region", { name: "Exercícios" })).toBeNull();
  });

  it("opens only the exercises of the block that was used", async () => {
    const more: PlayableExercise = {
      ...PRACTICE,
      id: "r",
      data: { prompt: "Faça o contador" },
    };
    renderReader({
      exercises: [QUIZ, PRACTICE, more],
      blocks: [block("useState", "p", "r"), block("", "gone"), block("vazia")],
    });
    // The group, and the one for the exercise in none: the others lead nowhere.
    expect(screen.getAllByRole("button", { name: /praticar/i })).toHaveLength(
      2,
    );
    const group = screen.getByRole("button", { name: "Praticar: useState" });
    await userEvent.click(group);
    const panel = within(screen.getByRole("region", { name: "useState" }));
    expect(panel.getByText("0 de 2 resolvidos")).toBeVisible();
    expect(panel.getByRole("article")).toHaveTextContent("Faça o perfil");
    await userEvent.click(panel.getByRole("button", { name: "Próximo" }));
    expect(panel.getByRole("article")).toHaveTextContent("Faça o contador");
    expect(panel.queryByRole("button", { name: "Próximo" })).toBeNull();
    await userEvent.click(
      panel.getByRole("button", { name: "Voltar ao texto" }),
    );
    expect(screen.queryByRole("region", { name: "useState" })).toBeNull();
    expect(group).toHaveFocus();

    expect(screen.getByText("Mais exercícios")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Praticar" }));
    expect(screen.getByRole("article")).toHaveTextContent("Qual é a certa?");
  });

  it("says so when the answer could not be sent", async () => {
    renderReader({ onSubmit: () => Promise.reject(new Error("offline")) });
    await open();
    await userEvent.click(screen.getByRole("radio", { name: /uma/i }));
    await userEvent.click(screen.getByRole("button", { name: "Responder" }));
    expect(await screen.findByText(/não foi possível enviar/i)).toBeVisible();
    expect(screen.getByRole("button", { name: "Responder" })).toBeEnabled();
  });

  it("starts at the first unsolved exercise and marks a practice as done", async () => {
    const onSubmit = renderReader({
      exercises: [{ ...QUIZ, solved: true }, PRACTICE],
    });
    await open();
    expect(screen.getByRole("article")).toHaveTextContent("Faça o perfil");
    expect(screen.getByText("Olá!")).not.toBeVisible();
    await userEvent.click(
      screen.getByRole("button", { name: "Ver resultado esperado" }),
    );
    expect(screen.getByText("Olá!")).toBeVisible();
    await userEvent.click(
      screen.getByRole("button", { name: "Marcar como feito" }),
    );
    expect(onSubmit).toHaveBeenCalledWith("p", { type: "practice" });
  });

  it("takes back a practice done, and keeps the keyboard on the sheet", async () => {
    let fail = true;
    const onClear = vi.fn();
    function Stateful() {
      const [solved, setSolved] = useState(true);
      return (
        <TutorialReader
          documentId="d"
          exercises={[{ ...PRACTICE, solved }]}
          blocks={[]}
          onSubmit={async () => {
            setSolved(true);
            return { isCorrect: true };
          }}
          onClear={async (id) => {
            onClear(id);
            if (fail) throw new Error("offline");
            setSolved(false);
          }}
        >
          <PracticeEnd />
        </TutorialReader>
      );
    }
    wrap(<Stateful />);
    await open();
    const undo = screen.getByRole("button", { name: "Desmarcar" });
    await userEvent.click(undo);
    expect(await screen.findByRole("alert")).toBeVisible();
    fail = false;
    await userEvent.click(undo);
    const done = await screen.findByRole("button", {
      name: "Marcar como feito",
    });
    expect(done).toHaveFocus();
    expect(onClear).toHaveBeenLastCalledWith("p");
    expect(screen.queryByRole("alert")).toBeNull();
    await userEvent.click(done);
    expect(
      await screen.findByRole("button", { name: "Voltar ao texto" }),
    ).toHaveFocus();
  });

  it("offers no undo for a solved quiz", async () => {
    renderReader({ exercises: [{ ...QUIZ, solved: true }] });
    await open();
    expect(screen.queryByRole("button", { name: "Desmarcar" })).toBeNull();
  });

  it("shows a visitor everything and sends them to sign in to answer", async () => {
    renderReader({ signInHref: "/auth?next=%2Fa%2Fb" });
    await open();
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Responder" })).toBeNull();
    expect(screen.getByText("Entrar para responder")).toHaveAttribute(
      "href",
      "/auth?next=%2Fa%2Fb",
    );
  });
});

describe("ExercisesAuthorPanel", () => {
  const saved: AuthorExercise[] = [
    {
      id: "q",
      type: "quiz",
      level: "beginner",
      data: {
        question: "Qual?",
        options: ["a", "b"],
        correctIndex: 1,
        explanations: ["x", "y"],
      },
    },
  ];
  const renderPanel = (blocks: ExerciseBlock[] = []) => {
    const handlers = {
      onCreate: vi.fn(async () => {}),
      onUpdate: vi.fn(async () => {}),
      onDelete: vi.fn(async () => {}),
      onReorder: vi.fn(async () => {}),
      onClose: vi.fn(),
      onPlace: vi.fn(),
      onUnplace: vi.fn(),
      onRename: vi.fn(),
      onOrder: vi.fn(),
      onMoveTo: vi.fn(),
      onDirty: vi.fn(),
    };
    wrap(
      <ExercisesAuthorPanel exercises={saved} blocks={blocks} {...handlers} />,
    );
    return handlers;
  };

  it("asks before dropping unsaved changes", async () => {
    const { onClose } = renderPanel();
    await userEvent.click(screen.getByRole("button", { name: "Editar Qual?" }));
    await userEvent.type(screen.getByLabelText("Pergunta"), " Diga.");
    await userEvent.keyboard("{Escape}");
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(
      await screen.findByRole("button", { name: "Descartar" }),
    );
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.queryByLabelText("Pergunta")).toBeNull();
  });

  it("only saves a complete exercise", async () => {
    const { onCreate } = renderPanel();
    await userEvent.click(screen.getByRole("button", { name: "Prática" }));
    const save = screen.getByRole("button", { name: "Salvar exercício" });
    expect(save).toBeDisabled();
    await userEvent.type(screen.getByLabelText("O que fazer"), "Monte");
    await userEvent.selectOptions(
      screen.getByLabelText("Nível"),
      "Intermediário",
    );
    await userEvent.click(save);
    await waitFor(() =>
      expect(onCreate).toHaveBeenCalledWith(
        {
          type: "practice",
          level: "intermediate",
          data: {
            prompt: "Monte",
            code: null,
            result: null,
            resultImageUrl: null,
          },
        },
        "rest",
      ),
    );
  });

  it("shows the exercises by block, creates in one, and moves between them", async () => {
    const { onCreate, onMoveTo, onRename, onPlace } = renderPanel([
      { ...block("useState", "q"), key: "s" },
      { ...block(""), key: "e" },
    ]);
    const box = within(screen.getByRole("region", { name: "useState" }));
    expect(box.getByRole("button", { name: "Editar Qual?" })).toBeVisible();
    await userEvent.type(screen.getByLabelText("Nome da caixa 2"), "u");
    expect(onRename).toHaveBeenCalledWith("e", "u");

    await userEvent.click(
      box.getByRole("button", { name: "Mudar de caixa: Qual?" }),
    );
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Caixa 2" }),
    );
    expect(onMoveTo).toHaveBeenCalledWith("q", "e");
    await userEvent.click(
      screen.getByRole("button", { name: "Nova caixa no texto" }),
    );
    expect(onPlace).toHaveBeenCalledWith();

    await userEvent.click(
      screen.getByRole("button", { name: "Prática: Caixa 2" }),
    );
    await userEvent.type(screen.getByLabelText("O que fazer"), "Monte");
    await userEvent.click(
      screen.getByRole("button", { name: "Salvar exercício" }),
    );
    await waitFor(() =>
      expect(onCreate).toHaveBeenCalledWith(
        expect.objectContaining({ type: "practice" }),
        "e",
      ),
    );
  });

  it("deletes only after confirming", async () => {
    const { onDelete } = renderPanel();
    await userEvent.click(
      screen.getByRole("button", { name: "Excluir Qual?" }),
    );
    expect(onDelete).not.toHaveBeenCalled();
    await userEvent.click(
      await screen.findByRole("button", { name: "Excluir" }),
    );
    expect(onDelete).toHaveBeenCalledWith("q");
  });
});
