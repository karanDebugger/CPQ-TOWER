import fs from "node:fs";

const inputPath = process.argv[2];
const outputPath = process.argv[3];
if (!inputPath || !outputPath) throw new Error("Usage: node scripts/summarize-audit.mjs <input.json> <output.json>");
const raw = JSON.parse(fs.readFileSync(inputPath, "utf8"));
const advisories = raw.advisories ?? {};
const rows = Object.values(advisories).map((advisory) => ({
  package: advisory.module_name,
  severity: advisory.severity,
  title: advisory.title,
  vulnerableVersions: advisory.vulnerable_versions,
  patchedVersions: advisory.patched_versions,
  dependencyPaths: advisory.findings?.flatMap((finding) => finding.paths ?? []) ?? [],
  recommendation: advisory.recommendation,
  url: advisory.url,
}));
fs.writeFileSync(outputPath, JSON.stringify({ generatedAt: new Date().toISOString(), rows }, null, 2));
console.log(JSON.stringify({ advisories: rows.length, outputPath }, null, 2));
