import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryProvider } from "@/components/query-provider";
import { GradingSwitch } from "@/components/tutorial/grading-switch";
import {
  PracticeBlock,
  PracticeEnd,
} from "@/components/tutorial/practice-entry";
import { TutorialDocument } from "@/components/tutorial/tutorial-document";
import * as api from "@/features/assessment/api";
import type { GradedTutorial } from "@/features/assessment/types";
import * as tutorialApi from "@/features/tutorial/api";
import { type ExerciseBlock, REST_BLOCK } from "@/features/tutorial/blocks";
import { getQueryClient } from "@/lib/query-client";
import { useAuthStore } from "@/store/useAuthStore";
import type { ExerciseSummary } from "@/types/api/exercises";
import { renderWithIntl } from "../utils/render";

vi.mock("@/features/assessment/api");
vi.mock("@/features/tutorial/api");

const QUESTIONS: ExerciseSummary[] = [1, 2, 3, 4, 5].map((n) => ({
  id: `q${n}`,
  type: "quiz",
  level: "beginner",
  data: { question: `Pergunta ${n}`, options: ["Uma", "Outra"] },
}));
const RESULT: GradedTutorial = {
  documentId: "d",
  title: "React",
  publishedAt: null,
  abstract: null,
  author: null,
  href: "/ana/x",
  percent: 88,
  submittedAt: "2026-12-22T15:00:00Z",
  attempts: 1,
  levels: ["beginner"],
  questions: { right: 4, total: 5 },
  own: { isPublic: false, byLevel: [], improve: [], retryAt: null },
};
const STATUS = {
  isAuthor: false,
  questions: 5,
  minQuestions: 5,
  retryAt: null,
  result: null,
};
const block = (...ids: string[]): ExerciseBlock => ({
  key: ids.join(),
  ids,
  title: "",
});
const conflict = () =>
  new AxiosError("", "", undefined, undefined, { status: 409 } as never);

const show = () =>
  renderWithIntl(
    <QueryProvider>
      <TutorialDocument
        blocks={[]}
        documentId="d"
        path="/ana/x"
        exercises={QUESTIONS}
        isAssessment
      >
        <PracticeEnd />
      </TutorialDocument>
    </QueryProvider>,
  );
const click = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole("button", { name }));

beforeEach(() => {
  getQueryClient().clear();
  localStorage.clear();
  vi.resetAllMocks();
  useAuthStore.setState({ isAuthenticated: true });
  vi.mocked(tutorialApi.getExercises).mockResolvedValue(QUESTIONS);
  vi.mocked(api.getAssessment).mockResolvedValue(STATUS);
});

/** The dialog's own button: the one behind it has the same name. */
const confirm = async () =>
  userEvent.click(
    within(await screen.findByRole("alertdialog")).getByRole("button", {
      name: "Entregar",
    }),
  );

/** Answers the first and the last question, and asks to hand in. */
async function answerTwo() {
  await click("Fazer avaliação");
  await click("Começar");
  await userEvent.click(screen.getByRole("radio", { name: /Outra/ }));
  for (let i = 0; i < 4; i++) await click("Próximo");
  await userEvent.click(screen.getByRole("radio", { name: /Uma/ }));
  await click("Entregar");
}

describe("a graded tutorial", () => {
  it("hands every answer in at once, blanks included, and shows the grade", async () => {
    vi.mocked(api.handInAttempt).mockResolvedValue({
      ...STATUS,
      retryAt: "2026-12-29T15:00:00Z",
      result: RESULT,
      attempt: { percent: 88 },
    });
    show();
    await answerTwo();
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveTextContent("3 questões estão em branco");
    await click("Ir para a questão em branco");
    expect(await screen.findByText("Pergunta 2")).toBeInTheDocument();
    expect(api.handInAttempt).not.toHaveBeenCalled();

    for (let i = 0; i < 3; i++) await click("Próximo");
    await click("Entregar");
    await confirm();
    expect(await screen.findByText("Sua nota: A, 88%")).toBeInTheDocument();
    expect(api.handInAttempt).toHaveBeenCalledWith("d", [
      { exerciseId: "q1", answer: "Outra" },
      { exerciseId: "q2", answer: null },
      { exerciseId: "q3", answer: null },
      { exerciseId: "q4", answer: null },
      { exerciseId: "q5", answer: "Uma" },
    ]);
    expect(screen.getByRole("heading", { name: "React" })).toBeInTheDocument();
    expect(screen.getByText("5 questões")).toBeInTheDocument();
    expect(screen.queryByText("Abrir o tutorial")).toBeNull();
    expect(localStorage.getItem("assessment::d")).toBeNull();
  });

  it("keeps the answers when handing in fails, and after a reload", async () => {
    vi.mocked(api.handInAttempt).mockRejectedValue(conflict());
    const { unmount } = show();
    await answerTwo();
    await confirm();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "As questões mudaram",
    );
    expect(api.handInAttempt).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(api.getAssessment).toHaveBeenCalledTimes(2));
    expect(screen.getByRole("radio", { name: /Uma/ })).toBeChecked();

    unmount();
    show();
    await click("Fazer avaliação");
    expect(await screen.findByText("2 de 5 respondidas")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Outra/ })).toBeChecked();
  });

  it("has a single way in, and asks the questions in the text's order", async () => {
    renderWithIntl(
      <QueryProvider>
        <TutorialDocument
          blocks={[block("q4"), block("q2"), REST_BLOCK]}
          documentId="d"
          path="/ana/x"
          exercises={QUESTIONS}
          isAssessment
        >
          <PracticeBlock block={block("q4")} />
          <PracticeBlock block={block("q2")} />
          <PracticeBlock block={REST_BLOCK} />
          <PracticeEnd />
        </TutorialDocument>
      </QueryProvider>,
    );
    expect(
      screen.getAllByRole("button", { name: /Fazer avaliação/ }),
    ).toHaveLength(1);
    await click("Fazer avaliação");
    await click("Começar");
    expect(await screen.findByText("Pergunta 4")).toBeInTheDocument();
    await click("Próximo");
    expect(screen.getByText("Pergunta 2")).toBeInTheDocument();
  });

  it("waits to be taken again, then starts over from the result", async () => {
    vi.mocked(api.getAssessment).mockResolvedValue({
      ...STATUS,
      result: RESULT,
    });
    show();
    await click("Ver resultado");
    await click("Refazer a avaliação");
    expect(await screen.findByText("0 de 5 respondidas")).toBeInTheDocument();
  });

  it("sends a visitor to sign in and tells its author apart", async () => {
    useAuthStore.setState({ isAuthenticated: false });
    const { unmount } = show();
    await click("Fazer avaliação");
    expect(screen.getByText("Entrar para fazer")).toHaveAttribute(
      "href",
      "/auth?next=%2Fana%2Fx",
    );
    expect(api.getAssessment).not.toHaveBeenCalled();
    unmount();

    useAuthStore.setState({ isAuthenticated: true });
    vi.mocked(api.getAssessment).mockResolvedValue({
      ...STATUS,
      isAuthor: true,
    });
    show();
    await click("Fazer avaliação");
    expect(await screen.findByText(/Este tutorial é seu/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Começar" })).toBeNull();
  });
});

describe("GradingSwitch", () => {
  it("tells what is missing and why it cannot change any more", async () => {
    const onChange = vi.fn().mockRejectedValue(conflict());
    renderWithIntl(
      <GradingSwitch enabled quizzes={3} practices={1} onChange={onChange} />,
    );
    expect(screen.getByText(/Faltam 2 quizzes/)).toBeInTheDocument();
    expect(screen.getByText(/A prática não aparece/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("switch", { name: "Vale nota" }));
    expect(onChange).toHaveBeenCalledWith(false);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Leitores já responderam",
    );
  });
});
