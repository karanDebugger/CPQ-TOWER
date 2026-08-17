import { spawnSync } from "node:child_process";
import fs from "node:fs";

const databaseUrl = process.env.PHASE4_EPHEMERAL_DATABASE_URL;
const command = process.env.PHASE4_DB_TEST_COMMAND;
if (!databaseUrl || !command) {
  console.error("BLOCKED: PHASE4_EPHEMERAL_DATABASE_URL and PHASE4_DB_TEST_COMMAND are required for isolated database validation.");
  process.exit(78);
}
fs.mkdirSync("artifacts", { recursive: true });
const result = spawnSync(command, { shell: true, stdio: "inherit", env: { ...process.env, DATABASE_URL: databaseUrl } });
process.exit(result.status ?? 1);
