import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ExercisesAside } from "@/components/escrever/editor/exercises-aside";
import { QueryProvider } from "@/components/query-provider";
import { PracticeBlock } from "@/components/tutorial/practice-entry";
import { TutorialDocument } from "@/components/tutorial/tutorial-document";
import * as api from "@/features/tutorial/api";
import { getQueryClient } from "@/lib/query-client";
import { useAuthStore } from "@/store/useAuthStore";
import type { ExerciseSummary } from "@/types/api/exercises";
import { renderWithIntl } from "../utils/render";

vi.mock("@/features/tutorial/api");

const QUIZ: ExerciseSummary = {
  id: "q",
  type: "quiz",
  level: "beginner",
  data: { question: "Qual?", options: ["Uma", "Outra"] },
};

beforeEach(() => {
  getQueryClient().clear();
  vi.resetAllMocks();
});

describe("TutorialDocument", () => {
  const show = (exercises: ExerciseSummary[]) =>
    renderWithIntl(
      <QueryProvider>
        <TutorialDocument documentId="d" path="/ana/x" exercises={exercises}>
          <p>Teoria</p>
          <PracticeBlock paper={null} />
        </TutorialDocument>
      </QueryProvider>,
    );

  it("sends a visitor to sign in and back, without asking for the progress", async () => {
    useAuthStore.setState({ isAuthenticated: false });
    show([QUIZ]);
    await userEvent.click(screen.getByRole("button", { name: /praticar/i }));
    expect(screen.getByText("Entrar para responder")).toHaveAttribute(
      "href",
      "/auth?next=%2Fana%2Fx",
    );
    expect(api.getExercises).not.toHaveBeenCalled();
  });

  it("marks what the reader solves", async () => {
    useAuthStore.setState({ isAuthenticated: true });
    vi.mocked(api.getExercises).mockResolvedValue([{ ...QUIZ, solved: false }]);
    vi.mocked(api.submitAnswer).mockResolvedValue({
      isCorrect: true,
      attemptsCount: 1,
    });
    show([QUIZ]);
    await userEvent.click(screen.getByRole("button", { name: /praticar/i }));
    await userEvent.click(screen.getByRole("radio", { name: /outra/i }));
    await userEvent.click(screen.getByRole("button", { name: "Responder" }));
    expect(await screen.findByText("1 de 1 resolvidos")).toBeVisible();
    expect(api.submitAnswer).toHaveBeenCalledWith("q", {
      type: "quiz",
      answerIndex: 1,
    });
  });

  it("reads as an article without exercises", () => {
    useAuthStore.setState({ isAuthenticated: false });
    show([]);
    expect(screen.getByText("Teoria")).toBeVisible();
    expect(screen.queryByRole("button", { name: /praticar/i })).toBeNull();
  });
});

describe("ExercisesAside", () => {
  const aside = (open: boolean, documentId?: string) => (
    <QueryProvider>
      <ExercisesAside open={open} documentId={documentId} onClose={() => {}} />
    </QueryProvider>
  );

  it("asks for a saved document first", () => {
    renderWithIntl(aside(true));
    expect(screen.getByText(/dê um título ao tutorial/i)).toBeVisible();
    expect(api.getExercises).not.toHaveBeenCalled();
  });

  it("keeps a form in progress while another panel is open", async () => {
    vi.mocked(api.getExercises).mockResolvedValue([]);
    const { rerender } = renderWithIntl(aside(true, "d"));
    await userEvent.click(
      await screen.findByRole("button", { name: "Prática" }),
    );
    await userEvent.type(screen.getByLabelText("O que fazer"), "Monte");
    rerender(aside(false, "d"));
    expect(screen.getByLabelText("O que fazer")).not.toBeVisible();
    rerender(aside(true, "d"));
    await waitFor(() =>
      expect(screen.getByLabelText("O que fazer")).toHaveValue("Monte"),
    );
  });
});
