import { describe, expect, it } from "vitest";
import { DEPTH, sheetPose } from "@/components/dossier/stack-pose";

describe("sheetPose", () => {
  it("draws the top DEPTH sheets of each pile", () => {
    expect(sheetPose(10, 10, 10)).toMatchObject({ top: true, depth: 0 });
    expect(sheetPose(10 + DEPTH - 1, 10, 10)).toMatchObject({
      turned: false,
      depth: DEPTH - 1,
    });
    expect(sheetPose(10 + DEPTH, 10, 10)).toBeNull();
    expect(sheetPose(9, 10, 10)).toMatchObject({ turned: true, depth: 0 });
    expect(sheetPose(10 - DEPTH, 10, 10)).toMatchObject({
      turned: true,
      depth: DEPTH - 1,
    });
    expect(sheetPose(10 - DEPTH - 1, 10, 10)).toBeNull();
  });

  it("turns a neighbour without a keyframe, so quick paging can be interrupted", () => {
    expect(sheetPose(3, 4, 3)).toMatchObject({ turned: true, fresh: false });
    expect(sheetPose(3, 3, 4)).toMatchObject({ top: true, fresh: false });
  });

  it("on a jump, animates the sheets that were not drawn", () => {
    expect(sheetPose(19, 20, 0)).toMatchObject({
      turned: true,
      wasTurned: false,
      fresh: true,
    });
    expect(sheetPose(20, 20, 0)).toMatchObject({
      top: true,
      wasTurned: false,
      fresh: true,
    });
    expect(sheetPose(0, 0, 20)).toMatchObject({
      top: true,
      wasTurned: true,
      fresh: true,
    });
  });

  it("on a jump, keeps the faces that were showing", () => {
    expect(sheetPose(0, 20, 0)).toMatchObject({ turned: true, depth: DEPTH });
    expect(sheetPose(19, 0, 20)).toMatchObject({ turned: false, depth: DEPTH });
  });

  it("turns every sheet at the notes, newest on top", () => {
    expect(sheetPose(11, 12, 11)).toMatchObject({ turned: true, depth: 0 });
  });
});
