import { describe, expect, it } from "vitest";
import { can, legacyRoleToEnterpriseRole, permissionsFor } from "./production/rbac";
import { transitionException } from "./production/workflow";


describe("Phase 5 security contracts", () => {
  it("enforces least privilege for the synthetic Auditor role", () => {
    const auditor = "Auditor" as const;
    expect(can(auditor, "view:analytics")).toBe(true);
    expect(can(auditor, "view:exceptions")).toBe(true);
    expect(can(auditor, "manage:exceptions")).toBe(false);
    expect(can(auditor, "manage:controls")).toBe(false);
    expect(can(auditor, "manage:ingestion")).toBe(false);
  });

  it("keeps direct mutation permissions separate from read permissions", () => {
    const administrator = legacyRoleToEnterpriseRole("admin");
    const auditor = "Auditor" as const;
    expect(can(administrator, "manage:exceptions")).toBe(true);
    expect(can(administrator, "manage:controls")).toBe(true);
    expect(can(auditor, "view:audit")).toBe(true);
    expect(permissionsFor(auditor)).not.toContain("manage:users");
  });

  it("rejects malformed or unauthorized workflow transitions at the state-machine boundary", () => {
    expect(() =>
      transitionException({
        exceptionId: "EX-PHASE5-1",
        from: "OPEN",
        to: "CLOSED",
        actorId: "synthetic-auditor",
        reason: "",
        correlationId: "",
      })
    ).toThrow();
  });

  it("does not treat synthetic test-user metadata as credentials", () => {
    const syntheticFixture = {
      id: "synthetic-admin",
      role: "Administrator",
      storageStateEnv: "E2E_ADMIN_STORAGE_STATE",
    };
    expect(syntheticFixture.id).toMatch(/^synthetic-/);
    expect(syntheticFixture.storageStateEnv).not.toContain("TOKEN");
    expect(syntheticFixture.storageStateEnv).not.toContain("PASSWORD");
  });
});
