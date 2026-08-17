import { describe, expect, it } from "vitest";
import { SyntheticAdapter, validateCanonicalQuotes } from "./production/adapters";
import { can, legacyRoleToEnterpriseRole, permissionsFor } from "./production/rbac";
import { auditEventForTransition, canTransition, transitionException } from "./production/workflow";

describe("Phase 3 production architecture seams", () => {
  it("provides a reproducible synthetic data adapter and ingestion report", async () => {
    const adapter = new SyntheticAdapter(20, 42);
    const rows = await adapter.fetch("batch");
    const report = validateCanonicalQuotes(rows, "ing-test");
    expect(rows).toHaveLength(20);
    expect(report.status).toBe("SUCCEEDED");
    expect(report.lineage.mappingVersion).toBe("canonical-cpq-v1");
  });

  it("enforces enterprise permissions through a role catalog", () => {
    expect(legacyRoleToEnterpriseRole("admin")).toBe("Administrator");
    expect(can("Auditor", "view:audit")).toBe(true);
    expect(can("Auditor", "manage:controls")).toBe(false);
    expect(permissionsFor("Administrator")).toContain("manage:users");
  });

  it("creates immutable auditable exception transitions", () => {
    expect(canTransition("OPEN", "TRIAGED")).toBe(true);
    expect(canTransition("CLOSED", "OPEN")).toBe(false);
    const transition = transitionException({ exceptionId: "EX-1", from: "OPEN", to: "TRIAGED", actorId: "user-1", reason: "Review required", correlationId: "corr-1" });
    const event = auditEventForTransition(transition);
    expect(Object.isFrozen(transition)).toBe(true);
    expect(event.action).toBe("OPEN_TO_TRIAGED");
    expect(event.correlationId).toBe("corr-1");
  });
});
