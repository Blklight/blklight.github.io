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

/** The letter's color, as `--grade`, and the ink that reads on it. */
export const GRADE_INK: Record<Grade, string> = {
  S: "[--grade:var(--color-blklight-600)] text-light",
  A: "[--grade:var(--color-blue-600)] text-light",
  B: "[--grade:var(--color-sky-400)] text-dark",
  C: "[--grade:var(--color-teal-400)] text-dark",
  D: "[--grade:var(--color-cyber-yellow-500)] text-dark",
  E: "[--grade:var(--color-orange-400)] text-dark",
  F: "[--grade:var(--color-red-600)] text-light",
};
