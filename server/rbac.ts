import { TRPCError } from "@trpc/server";
import { getUserOrgRole } from "./db";

export type OrgRole = "admin" | "auditor" | "consultant" | "client_user";

export const ROLE_HIERARCHY: Record<OrgRole, number> = {
  admin: 4,
  consultant: 3,
  auditor: 2,
  client_user: 1,
};

export function hasMinimumRole(userRole: OrgRole, requiredRole: OrgRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole];
}

export async function requireOrgAccess(userId: number, organizationId: number) {
  const role = await getUserOrgRole(userId, organizationId);
  if (!role) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "You do not have access to this organization",
    });
  }
  return role;
}

export async function requireOrgRole(
  userId: number,
  organizationId: number,
  minimumRole: OrgRole
) {
  const role = await requireOrgAccess(userId, organizationId);
  if (!hasMinimumRole(role, minimumRole)) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: `This action requires ${minimumRole} role or higher`,
    });
  }
  return role;
}

export function canManageAudits(role: OrgRole): boolean {
  return hasMinimumRole(role, "auditor");
}

export function canManageDocuments(role: OrgRole): boolean {
  return hasMinimumRole(role, "consultant");
}

export function canManageEmissions(role: OrgRole): boolean {
  return hasMinimumRole(role, "client_user");
}

export function canManageOrganization(role: OrgRole): boolean {
  return hasMinimumRole(role, "admin");
}
