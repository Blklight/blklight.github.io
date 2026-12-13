import { describe, expect, it } from "vitest";
import { jobErrors } from "@/features/account/components/experience-panel";

const job = {
  title: "Editora",
  company: "Acme",
  start: "2024-03",
  end: null as string | null,
};

describe("jobErrors", () => {
  it("accepts a current job", () => {
    expect(jobErrors(job)).toEqual({});
  });

  it("asks for title, company and start", () => {
    expect(jobErrors({ ...job, title: " ", company: "", start: "" })).toEqual({
      title: "required",
      company: "required",
      start: "required",
    });
  });

  it("flags an end before the start and an unchecked current with no end", () => {
    expect(jobErrors({ ...job, end: "2024-01" }).end).toBe("order");
    expect(jobErrors({ ...job, end: "" }).end).toBe("required");
  });
});
