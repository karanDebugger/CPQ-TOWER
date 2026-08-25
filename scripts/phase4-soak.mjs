import { spawnSync } from "node:child_process";
import fs from "node:fs";

const iterations = Number(process.env.PHASE4_SOAK_ITERATIONS ?? "10");
if (!Number.isInteger(iterations) || iterations < 1) {
  throw new Error("PHASE4_SOAK_ITERATIONS must be a positive integer");
}
fs.mkdirSync("artifacts/phase4-soak", { recursive: true });
const reports = [];
for (let index = 1; index <= iterations; index += 1) {
  const reportFile = `artifacts/phase4-soak/run-${String(index).padStart(3, "0")}.json`;
  const result = spawnSync("pnpm", ["test:load"], {
    stdio: "inherit",
    env: { ...process.env, LOAD_REPORT_FILE: reportFile },
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
  reports.push(JSON.parse(fs.readFileSync(reportFile, "utf8")));
}
const p95 = reports.map((report) => report.p95Ms);
const summary = {
  iterations,
  maxP95Ms: Math.max(...p95),
  meanP95Ms: p95.reduce((sum, value) => sum + value, 0) / p95.length,
  maxErrorRate: Math.max(...reports.map((report) => report.errorRate)),
  reports,
};
fs.writeFileSync("artifacts/phase4-soak/summary.json", JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));
