export const GRADES = ["S", "A", "B", "C", "D", "E", "F"] as const;
export type Grade = (typeof GRADES)[number];

/** The least percentage each letter asks for. */
const FLOOR: Record<Grade, number> = {
  S: 95,
  A: 85,
  B: 75,
  C: 65,
  D: 50,
  E: 30,
  F: 0,
};

export const gradeOf = (percent: number): Grade =>
  GRADES.find((grade) => percent >= FLOOR[grade]) ?? "F";

/** The block and the strip that closes it. The hues are Lumen's tiers, each with the ink that reads on it. */
export const GRADE_INK: Record<Grade, string> = {
  S: "bg-blklight-600 text-light",
  A: "bg-blue-600 text-light",
  B: "bg-sky-400 text-dark",
  C: "bg-teal-400 text-dark",
  D: "bg-cyber-yellow-500 text-dark",
  E: "bg-green-400 text-dark",
  F: "bg-neutral-400 text-dark",
};
