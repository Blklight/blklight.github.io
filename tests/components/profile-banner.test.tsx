import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProfileBanner } from "@/components/profile/profile-banner";
import { PROFILE_DOCS_PARAMS, profileKeys } from "@/features/profile/queries";

function renderBanner(
  props: { coverUrl: string | null; showWork: boolean },
  covers: Array<string | null> = [],
) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  client.setQueryData(profileKeys.documents("ana", PROFILE_DOCS_PARAMS), {
    pages: [
      {
        items: covers.map((coverImageUrl, i) => ({
          id: `d${i}`,
          coverImageUrl,
        })),
        nextCursor: null,
        total: covers.length,
      },
    ],
    pageParams: [undefined],
  });
  return render(
    <QueryClientProvider client={client}>
      <ProfileBanner username="ana" {...props} />
    </QueryClientProvider>,
  );
}

describe("ProfileBanner", () => {
  it("shows the author's cover when there is one", () => {
    renderBanner({ coverUrl: "https://x.test/c.webp", showWork: true }, [
      "https://x.test/a.webp",
    ]);
    expect(
      screen.getByTestId("profile-cover").querySelector("img"),
    ).toHaveAttribute("src", "https://x.test/c.webp");
  });

  it("falls back to a collage of document covers, skipping documents without one", () => {
    renderBanner({ coverUrl: null, showWork: true }, [
      "https://x.test/a.webp",
      null,
      "https://x.test/b.webp",
    ]);
    const showcase = screen.getByTestId("profile-showcase");
    expect(showcase.querySelectorAll("img")).toHaveLength(2);
  });

  it("shows a plain band when the work may not be shown", () => {
    renderBanner({ coverUrl: null, showWork: false }, [
      "https://x.test/a.webp",
    ]);
    expect(screen.getByTestId("profile-band")).toBeInTheDocument();
    expect(screen.queryByTestId("profile-showcase")).toBeNull();
  });
});
