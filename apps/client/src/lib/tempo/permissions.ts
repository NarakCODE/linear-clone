import type { Issue, TeamMember, WorkspaceMember, WorkspaceRole } from "@/lib/tempo/types";

const ADMIN_ROLES = new Set<WorkspaceRole>(["owner", "admin"]);

export type SettingsSection =
  | "audit-log"
  | "billing"
  | "export"
  | "general"
  | "integrations"
  | "labels"
  | "members"
  | "security"
  | "teams";

export function isActiveWorkspaceMember(
  membership: WorkspaceMember | null | undefined,
): membership is WorkspaceMember {
  return membership?.status === "active";
}

export function hasWorkspaceRole(
  membership: WorkspaceMember | null | undefined,
  roles: WorkspaceRole | WorkspaceRole[],
) {
  if (!isActiveWorkspaceMember(membership)) {
    return false;
  }

  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  return allowedRoles.includes(membership.role);
}

export function isWorkspaceAdmin(membership: WorkspaceMember | null | undefined) {
  return isActiveWorkspaceMember(membership) && ADMIN_ROLES.has(membership.role);
}

export function isWorkspaceOwner(membership: WorkspaceMember | null | undefined) {
  return hasWorkspaceRole(membership, "owner");
}

export function isGuest(membership: WorkspaceMember | null | undefined) {
  return hasWorkspaceRole(membership, "guest");
}

export function isTeamLead(teamMembership: TeamMember | null | undefined) {
  return teamMembership?.role === "lead";
}

export function canManageWorkspace(membership: WorkspaceMember | null | undefined) {
  return isWorkspaceAdmin(membership);
}

export function canDeleteWorkspace(membership: WorkspaceMember | null | undefined) {
  return isWorkspaceOwner(membership);
}

export function canInviteMembers(membership: WorkspaceMember | null | undefined) {
  return isWorkspaceAdmin(membership);
}

export function canManageTeam(
  membership: WorkspaceMember | null | undefined,
  teamMembership: TeamMember | null | undefined,
) {
  return isWorkspaceAdmin(membership) || isTeamLead(teamMembership);
}

export function canViewTeamHealth(membership: WorkspaceMember | null | undefined) {
  return isActiveWorkspaceMember(membership) && !isGuest(membership);
}

export function canCreateProject(membership: WorkspaceMember | null | undefined) {
  return isActiveWorkspaceMember(membership) && !isGuest(membership);
}

export function canBulkEditIssues(membership: WorkspaceMember | null | undefined) {
  return isActiveWorkspaceMember(membership) && !isGuest(membership);
}

export function canEditIssue(membership: WorkspaceMember | null | undefined, issue: Issue, currentUserId: string) {
  if (!isActiveWorkspaceMember(membership)) {
    return false;
  }

  if (isWorkspaceAdmin(membership) || membership.role === "member") {
    return true;
  }

  return membership.role === "guest" && issue.createdBy.id === currentUserId;
}

export function canViewSettingsSection(membership: WorkspaceMember | null | undefined, section: SettingsSection) {
  if (!isActiveWorkspaceMember(membership)) {
    return false;
  }

  if (section === "general") {
    return !isGuest(membership);
  }

  return isWorkspaceAdmin(membership);
}
