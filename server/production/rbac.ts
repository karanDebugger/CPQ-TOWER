export const ENTERPRISE_ROLES = ["Executive", "CPQ Analyst", "Sales Operations", "Pricing", "Approver", "Control Owner", "Administrator", "Auditor"] as const;
export type EnterpriseRole = typeof ENTERPRISE_ROLES[number];
export type Permission = "view:analytics" | "view:quote" | "view:exceptions" | "manage:exceptions" | "manage:ingestion" | "manage:controls" | "approve:changes" | "view:audit" | "manage:users" | "run:scenario";

const ROLE_PERMISSIONS: Record<EnterpriseRole, readonly Permission[]> = {
  Executive: ["view:analytics", "view:quote", "view:exceptions", "run:scenario"],
  "CPQ Analyst": ["view:analytics", "view:quote", "view:exceptions", "manage:exceptions", "manage:ingestion", "run:scenario"],
  "Sales Operations": ["view:analytics", "view:quote", "view:exceptions", "manage:exceptions", "manage:ingestion", "run:scenario"],
  Pricing: ["view:analytics", "view:quote", "view:exceptions", "manage:exceptions", "manage:ingestion", "manage:controls", "run:scenario"],
  Approver: ["view:analytics", "view:quote", "view:exceptions", "manage:exceptions", "approve:changes"],
  "Control Owner": ["view:analytics", "view:quote", "view:exceptions", "manage:controls", "approve:changes", "run:scenario"],
  Administrator: ["view:analytics", "view:quote", "view:exceptions", "manage:exceptions", "manage:ingestion", "manage:controls", "approve:changes", "view:audit", "manage:users", "run:scenario"],
  Auditor: ["view:analytics", "view:quote", "view:exceptions", "view:audit"],
};

export function permissionsFor(role: EnterpriseRole) { return ROLE_PERMISSIONS[role]; }
export function can(role: EnterpriseRole, permission: Permission) { return ROLE_PERMISSIONS[role].includes(permission); }
export function legacyRoleToEnterpriseRole(role: "user" | "admin"): EnterpriseRole { return role === "admin" ? "Administrator" : "CPQ Analyst"; }
