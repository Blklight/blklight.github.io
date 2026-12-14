// Fails when a hand-written source file grows past MAX_LINES: split it by concern
// (a hook, a subcomponent) instead. Generated code, vendored UI and the labs are exempt.
import { readdirSync, readFileSync } from "node:fs";

const MAX_LINES = 500;
const EXEMPT = [
  /^src\/components\/(ui|animate-ui)\//,
  /\.generated\.ts$/,
  /^src\/app\/(lab|examples)\//,
];

const offenders = readdirSync("src", { recursive: true, encoding: "utf8" })
  .map((path) => `src/${path}`)
  .filter((path) => /\.tsx?$/.test(path))
  .filter((path) => !EXEMPT.some((rule) => rule.test(path)))
  .map((path) => [readFileSync(path, "utf8").split("\n").length, path] as const)
  .filter(([lines]) => lines > MAX_LINES)
  .sort((a, b) => b[0] - a[0]);

if (offenders.length > 0) {
  console.error(
    `Files over ${MAX_LINES} lines (split them by concern):\n${offenders
      .map(([lines, path]) => `${lines}\t${path}`)
      .join("\n")}`,
  );
  process.exit(1);
}
