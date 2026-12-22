import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PollBlock, PollScope } from "@/components/polls/poll-block";
import { QueryProvider } from "@/components/query-provider";
import * as api from "@/features/polls/api";
import type { Poll } from "@/features/polls/poll-node";
import { getQueryClient } from "@/lib/query-client";
import { useAuthStore } from "@/store/useAuthStore";
import { renderWithIntl } from "../utils/render";

vi.mock("@/features/polls/api");

const POLL: Poll = {
  id: "p",
  question: "Qual você usa?",
  options: [
    { id: "a", label: "React" },
    { id: "b", label: "Vue" },
    { id: "c", label: " " },
  ],
  multiple: false,
  closed: false,
};
const OPEN: api.PollResult = {
  pollId: "p",
  closed: false,
  totalVotes: 1,
  myVote: [],
  counts: null,
};
const VOTED: api.PollResult = {
  ...OPEN,
  totalVotes: 2,
  myVote: ["b"],
  counts: { a: 1, b: 1 },
};

const show = (poll = POLL) =>
  renderWithIntl(
    <QueryProvider>
      <PollScope documentId="d" path="/ana/x">
        <PollBlock poll={poll} />
      </PollScope>
    </QueryProvider>,
  );
const result = () => screen.findByRole("region", { name: /resultado/i });

beforeEach(() => {
  getQueryClient().clear();
  vi.resetAllMocks();
  useAuthStore.setState({ isAuthenticated: true });
});

describe("PollBlock", () => {
  it("shows the result only after the vote, and moves there", async () => {
    vi.mocked(api.getPolls).mockResolvedValue([OPEN]);
    vi.mocked(api.votePoll).mockResolvedValue(VOTED);
    show();
    expect(await screen.findByText("1 voto")).toBeVisible();
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    expect(screen.queryByText(/%/)).toBeNull();

    await userEvent.click(screen.getByRole("radio", { name: /vue/i }));
    await userEvent.click(screen.getByRole("button", { name: /votar/i }));
    expect(api.votePoll).toHaveBeenCalledWith("d", "p", ["b"]);
    const region = await result();
    expect(region).toHaveFocus();
    expect(within(region).getAllByText(/50/)).toHaveLength(2);
    expect(
      within(region).getByText("Seu voto").closest("li"),
    ).toHaveTextContent("Vue");
  });

  it("asks for an option before sending", async () => {
    vi.mocked(api.getPolls).mockResolvedValue([OPEN]);
    show();
    await screen.findByText("1 voto");
    await userEvent.click(screen.getByRole("button", { name: /votar/i }));
    expect(await screen.findByText(/escolha uma opção/i)).toBeVisible();
    expect(api.votePoll).not.toHaveBeenCalled();
  });

  it("changes the vote from the one given, or keeps it", async () => {
    vi.mocked(api.getPolls).mockResolvedValue([VOTED]);
    show();
    await result();
    await userEvent.click(screen.getByRole("button", { name: /mudar voto/i }));
    expect(screen.getByRole("radio", { name: /vue/i })).toBeChecked();
    expect(screen.getByRole("radio", { name: /vue/i })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: /manter/i }));
    expect(await result()).toHaveFocus();
    expect(api.votePoll).not.toHaveBeenCalled();
  });

  it("takes several options when the author allows it", async () => {
    vi.mocked(api.getPolls).mockResolvedValue([OPEN]);
    vi.mocked(api.votePoll).mockResolvedValue({ ...VOTED, myVote: ["a", "b"] });
    show({ ...POLL, multiple: true });
    await screen.findByText("1 voto");
    await userEvent.click(screen.getByRole("checkbox", { name: /vue/i }));
    await userEvent.click(screen.getByRole("checkbox", { name: /react/i }));
    await userEvent.click(screen.getByRole("button", { name: /votar/i }));
    expect(api.votePoll).toHaveBeenCalledWith("d", "p", ["a", "b"]);
  });

  it("keeps the choice when the vote fails", async () => {
    vi.mocked(api.getPolls).mockResolvedValue([OPEN]);
    vi.mocked(api.votePoll).mockRejectedValue(new Error("x"));
    show();
    await screen.findByText("1 voto");
    await userEvent.click(screen.getByRole("radio", { name: /vue/i }));
    await userEvent.click(screen.getByRole("button", { name: /votar/i }));
    expect(
      await screen.findByText(/não foi enviado/, undefined, { timeout: 5000 }),
    ).toBeVisible();
    // The poll may have changed meanwhile.
    expect(api.getPolls).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("radio", { name: /vue/i })).toBeChecked();
    expect(screen.getByRole("button", { name: /votar/i })).toBeEnabled();
  });

  it("sends a visitor to sign in and back", async () => {
    useAuthStore.setState({ isAuthenticated: false });
    vi.mocked(api.getPolls).mockResolvedValue([OPEN]);
    show();
    expect(await screen.findByText("Entrar para votar")).toHaveAttribute(
      "href",
      "/auth?next=%2Fana%2Fx",
    );
    expect(screen.getByRole("radio", { name: /vue/i })).toBeDisabled();
  });

  it("shows a closed poll's result to who did not vote, with no way to vote", async () => {
    vi.mocked(api.getPolls).mockResolvedValue([
      { ...OPEN, closed: true, counts: { a: 1, b: 0 } },
    ]);
    show();
    await result();
    expect(screen.getByText(/encerrada/i)).toBeVisible();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("offers to try again when the votes do not load", async () => {
    vi.mocked(api.getPolls).mockRejectedValue(
      Object.assign(new Error("x"), { response: { status: 404 } }),
    );
    show();
    const retry = await screen.findByRole(
      "button",
      { name: /tentar de novo/i },
      { timeout: 10_000 },
    );
    vi.mocked(api.getPolls).mockResolvedValue([OPEN]);
    await userEvent.click(retry);
    await waitFor(() => expect(screen.getByText("1 voto")).toBeVisible());
  }, 15_000);
});
