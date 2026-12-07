import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RequireAuth } from "@/components/require-auth";
import { useAuthStore } from "@/store/useAuthStore";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

describe("RequireAuth", () => {
  beforeEach(() => {
    replace.mockClear();
    useAuthStore.getState().setSession({ id: "u1" } as never, "token");
  });

  it("redirects when the session ends after mount", () => {
    render(<RequireAuth>secret</RequireAuth>);
    expect(screen.getByText("secret")).toBeInTheDocument();
    expect(replace).not.toHaveBeenCalled();

    act(() => useAuthStore.getState().clearSession());

    expect(screen.queryByText("secret")).not.toBeInTheDocument();
    expect(replace).toHaveBeenCalledWith("/auth");
  });
});
