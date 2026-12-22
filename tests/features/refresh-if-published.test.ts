import { beforeEach, describe, expect, it, vi } from "vitest";
import { refreshIfPublished } from "@/features/documents/refresh-if-published";
import { refreshPublicDocument } from "@/features/documents/refresh-public-document";
import { useAuthStore } from "@/store/useAuthStore";
import type { User } from "@/types/api.types";

vi.mock("@/features/documents/refresh-public-document", () => ({
  refreshPublicDocument: vi.fn(async () => {}),
}));

const refresh = vi.mocked(refreshPublicDocument);

describe("refreshIfPublished", () => {
  beforeEach(() => {
    refresh.mockClear();
    useAuthStore.setState({ user: { username: "ana" } as User });
  });

  it("refreshes the public page of a published document", async () => {
    await refreshIfPublished({ status: "published", slug: "texto" });
    expect(refresh).toHaveBeenCalledWith("ana", "texto");
  });

  it("leaves drafts, unknown documents and signed-out sessions alone", async () => {
    await refreshIfPublished({ status: "draft", slug: "texto" });
    await refreshIfPublished(undefined);
    useAuthStore.setState({ user: null });
    await refreshIfPublished({ status: "published", slug: "texto" });
    expect(refresh).not.toHaveBeenCalled();
  });

  it("does not turn a failed refresh into an error", async () => {
    refresh.mockRejectedValueOnce(new Error("offline"));
    await expect(
      refreshIfPublished({ status: "published", slug: "texto" }),
    ).resolves.toBeUndefined();
  });
});
