import { describe, expect, it } from "vitest";
import { maskDocument } from "@/features/contracts/mask";

describe("maskDocument", () => {
  it("keeps the punctuation and only the last 4 characters", () => {
    expect(maskDocument("45.231.876/0001-87")).toBe("••.•••.•••/••01-87");
    expect(maskDocument("AB 123456")).toBe("•• ••3456");
    expect(maskDocument("123")).toBe("123");
  });
});
