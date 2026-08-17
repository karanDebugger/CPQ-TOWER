import fs from "node:fs";

const input = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const output = process.argv[3];
const direct = new Set(["@trpc/server", "@trpc/client", "@trpc/react-query", "axios", "nanoid", "drizzle-orm", "recharts"]);
const priority = { critical: 0, high: 1, moderate: 2, low: 3 };
const versionFromPath = (row) => {
  const first = row.dependencyPaths?.[0] ?? "";
  const match = first.match(new RegExp(`${row.package.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}@([^ >]+)`));
  return match?.[1] ?? "transitive/see path";
};
const firstPath = (row) => row.dependencyPaths?.[0] ?? "not reported";
const rows = [...input.rows].sort((a, b) => (priority[a.severity] - priority[b.severity]) || a.package.localeCompare(b.package));
const body = rows.map((row) => {
  const installed = versionFromPath(row);
  const isDirect = direct.has(row.package);
  const patched = row.patchedVersions && row.patchedVersions !== "<0.0.0" ? row.patchedVersions : "No patched version reported";
  const remediable = patched !== "No patched version reported";
  const risk = isDirect ? "Direct dependency upgrade may affect runtime/API compatibility" : "Transitive upgrade may require parent-package or lockfile change";
  const action = remediable ? `Upgrade to ${patched}; rerun check/test/build and security scans` : "Obtain maintainer guidance or remove/replace the dependency path";
  const approval = row.severity === "critical" || row.severity === "high" ? "YES — security-owner approval required before acceptance" : "No, unless deferred beyond policy SLA";
  return `| ${row.package} | ${installed} | ${row.severity.toUpperCase()} — ${row.title} | ${firstPath(row)} | ${patched} | ${risk} | ${action} | ${approval} |`;
}).join("\n");
const doc = `# Dependency Security Inventory\n\n> This inventory is evidence for the synthetic CPQ Control Tower checkpoint. It does not constitute a security certification, penetration test, or production approval. Findings remain fail-closed.\n\nGenerated from the production-only pnpm audit artifact at ${input.generatedAt}. The normalized inventory contains ${rows.length} advisory records; aggregate severity counts are retained in the audit artifact and CI report.\n\n| Package | Installed version | Finding / severity | Affected component/path | Remediation available | Compatibility risk | Recommended action | Security-owner approval required |\n|---|---|---|---|---|---|---|---|\n${body}\n\n## Interpretation\n\nThe **critical and high** rows require remediation, removal of the affected path, or time-bounded security-owner risk acceptance. A patched version being available does not mean the upgrade has been applied or validated. Transitive paths require parent-package compatibility review; direct paths require application regression validation.\n\n## References\n\n[1]: https://pnpm.io/cli/audit "pnpm audit documentation"\n[2]: https://owasp.org/www-project-dependency-check/ "OWASP dependency risk guidance"\n`;
fs.writeFileSync(output, doc);
console.log(JSON.stringify({ rows: rows.length, output }, null, 2));
