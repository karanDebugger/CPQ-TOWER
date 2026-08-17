import { writeFile } from "node:fs/promises";

const baseUrl = process.env.LOAD_BASE_URL ?? "http://127.0.0.1:3000";
const paths = (process.env.LOAD_PATHS ?? "/healthz,/readyz").split(",").filter(Boolean);
const totalRequests = Number(process.env.LOAD_REQUESTS ?? 400);
const concurrency = Number(process.env.LOAD_CONCURRENCY ?? 40);
const maxP95Ms = Number(process.env.LOAD_MAX_P95_MS ?? 500);
const maxErrorRate = Number(process.env.LOAD_MAX_ERROR_RATE ?? 0);

if (!Number.isInteger(totalRequests) || totalRequests <= 0) throw new Error("LOAD_REQUESTS must be a positive integer");
if (!Number.isInteger(concurrency) || concurrency <= 0) throw new Error("LOAD_CONCURRENCY must be a positive integer");

const durations = [];
let completed = 0;
let failures = 0;
const startedAt = performance.now();

async function request(index) {
  const path = paths[index % paths.length];
  const started = performance.now();
  try {
    const response = await fetch(new URL(path, baseUrl));
    const duration = performance.now() - started;
    durations.push(duration);
    if (!response.ok) failures += 1;
  } catch {
    durations.push(performance.now() - started);
    failures += 1;
  } finally {
    completed += 1;
  }
}

while (completed < totalRequests) {
  const batchSize = Math.min(concurrency, totalRequests - completed);
  const startIndex = completed;
  await Promise.all(Array.from({ length: batchSize }, (_, offset) => request(startIndex + offset)));
}

durations.sort((a, b) => a - b);
const percentile = (p) => durations[Math.min(durations.length - 1, Math.ceil(durations.length * p) - 1)] ?? 0;
const elapsedMs = performance.now() - startedAt;
const errorRate = failures / totalRequests;
const p95Ms = percentile(0.95);
const report = { baseUrl, paths, totalRequests, concurrency, failures, errorRate, elapsedMs: Math.round(elapsedMs), requestsPerSecond: Number((totalRequests / (elapsedMs / 1000)).toFixed(2)), p50Ms: Number(percentile(0.5).toFixed(2)), p95Ms: Number(p95Ms.toFixed(2)), maxP95Ms, maxErrorRate };
console.log(JSON.stringify(report, null, 2));
if (process.env.LOAD_REPORT_FILE) await writeFile(process.env.LOAD_REPORT_FILE, `${JSON.stringify(report, null, 2)}\n`);
if (errorRate > maxErrorRate || p95Ms > maxP95Ms) process.exitCode = 1;
