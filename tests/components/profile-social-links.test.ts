import { describe, expect, it } from "vitest";
import { socialHrefs } from "@/components/profile/social-links";

describe("socialHrefs", () => {
  it("keeps URLs, expands handles and drops anything else", () => {
    expect(
      socialHrefs({
        website: "https://ana.dev",
        github: "@ana",
        twitter: "javascript:alert(1)",
        linkedin: "",
        bluesky: "ana.bsky.social",
      }),
    ).toEqual([
      { network: "website", href: "https://ana.dev", display: "ana.dev" },
      { network: "github", href: "https://github.com/ana", display: "@ana" },
      {
        network: "bluesky",
        href: "https://bsky.app/profile/ana.bsky.social",
        display: "@ana.bsky.social",
      },
    ]);
  });
});
