export type SyntheticTestRole = "admin" | "auditor";

export type SyntheticTestUser = {
  id: string;
  displayName: string;
  role: SyntheticTestRole;
  permissions: string[];
  storageStateEnv: string;
  expectedControlNavigation: "visible" | "hidden";
  expectedExceptionMutation: "allowed" | "forbidden";
};

/**
 * Role metadata only. These users deliberately contain no passwords, cookies,
 * OAuth tokens, enterprise identifiers, or Pentair data. Approved CI supplies
 * the corresponding authenticated synthetic storage-state files separately.
 */
export const SYNTHETIC_TEST_USERS: Record<
  SyntheticTestRole,
  SyntheticTestUser
> = {
  admin: {
    id: "synthetic-admin",
    displayName: "Synthetic Admin",
    role: "admin",
    permissions: [
      "read:analytics",
      "read:quotes",
      "manage:exceptions",
      "manage:controls",
      "manage:ingestion",
    ],
    storageStateEnv: "E2E_ADMIN_STORAGE_STATE",
    expectedControlNavigation: "visible",
    expectedExceptionMutation: "allowed",
  },
  auditor: {
    id: "synthetic-auditor",
    displayName: "Synthetic Auditor",
    role: "auditor",
    permissions: ["read:analytics", "read:quotes", "read:exceptions"],
    storageStateEnv: "E2E_AUDITOR_STORAGE_STATE",
    expectedControlNavigation: "hidden",
    expectedExceptionMutation: "forbidden",
  },
};

export function getSyntheticUser(role: SyntheticTestRole): SyntheticTestUser {
  return SYNTHETIC_TEST_USERS[role];
}
