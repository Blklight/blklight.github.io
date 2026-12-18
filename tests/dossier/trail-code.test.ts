import { expect, it } from "vitest";
import { nextTrailCode } from "@/features/dossier/trail-code";

it("goes one past the highest TRL number, ignoring the author's own codes", () => {
  expect(nextTrailCode([])).toBe("TRL-001");
  expect(nextTrailCode(["TRL-001", "TRL-003"])).toBe("TRL-004");
  expect(nextTrailCode(["REACT-90", null, "TRL-002"])).toBe("TRL-003");
  expect(nextTrailCode(["TRL-999"])).toBe("TRL-1000");
});
