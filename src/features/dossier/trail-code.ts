/** The code a new trail starts with: one past the author's highest TRL number, so a deleted trail never makes it repeat. */
export function nextTrailCode(codes: (string | null)[]): string {
  const numbers = codes.map((c) =>
    Number(c?.match(/^TRL-(\d{1,6})$/i)?.[1] ?? 0),
  );
  return `TRL-${String(Math.max(0, ...numbers) + 1).padStart(3, "0")}`;
}
