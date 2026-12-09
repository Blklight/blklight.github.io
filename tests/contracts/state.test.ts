import { describe, expect, it } from "vitest";
import { clientParty, contractState } from "@/features/contracts/state";
import type { Contract } from "@/features/contracts/types";

const base = {
  status: "sent",
  expired: false,
  viewedAt: null,
  fields: { parties: [] },
} as unknown as Contract;

describe("contractState", () => {
  it("derives viewed and expired from a sent contract", () => {
    expect(contractState(base)).toBe("sent");
    expect(contractState({ ...base, viewedAt: "2026-12-08T10:00:00Z" })).toBe(
      "viewed",
    );
    expect(
      contractState({ ...base, viewedAt: "2026-12-08", expired: true }),
    ).toBe("expired");
    expect(contractState({ ...base, status: "signed" })).toBe("signed");
    expect(contractState({ ...base, status: "draft" })).toBe("draft");
  });

  it("finds the client party", () => {
    const parties = [
      { role: "contractor", name: "A" },
      { role: "client", name: "B" },
    ];
    expect(
      clientParty({ ...base, fields: { ...base.fields, parties } } as Contract)
        ?.name,
    ).toBe("B");
    expect(clientParty(base)).toBeNull();
  });
});
