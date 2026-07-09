# 5. API Specification

**Product:** Tempo  
**Version:** 1.0  
**Status:** Draft  
**Last Updated:** 2026-07-09  
**Source:** `docs/PRD.md`, `docs/PRD-USER-FLOWS.md`, `docs/database-design.sql`

This document defines the MVP backend API surface for Tempo. It covers the authenticated BFF/public REST
contract needed for workspace setup, teams, issues, planning, collaboration, search, notifications, integrations,
admin, and deterministic health metrics.

## 5.1 API Conventions

### Base URL and Versioning

- Base path: `/api/v1`
- Authentication: secure HTTP-only session cookie for first-party app clients. Future public API clients may use
  bearer tokens, but OAuth app management is outside MVP.
- Content type: `application/json` unless the endpoint explicitly returns a file, stream, or upload URL.
- IDs: UUID strings.
- Dates: ISO 8601. Date-only fields use `YYYY-MM-DD`.
- Pagination: cursor-based on all list endpoints.
- For `GET` endpoints, the request body is always none; query params are the request contract.

### Common List Query

```ts
{
  cursor?: string;
  limit?: number; // default 50, max 100
}
```

### Common List Response

```ts
{
  data: T[];
  pageInfo: {
    nextCursor: string | null;
    hasNextPage: boolean;
  };
}
```

### Common Error Response

```ts
{
  error: {
    code: string;
    message: string;
    fieldErrors?: Record<string, string[]>;
    requestId: string;
  };
}
```

### Common Error Cases

- `400 BAD_REQUEST` - malformed JSON, invalid query, invalid cursor.
- `401 UNAUTHENTICATED` - no valid session.
- `403 FORBIDDEN` - authenticated but missing workspace, team, project, or admin permission.
- `404 NOT_FOUND` - resource does not exist or is hidden by workspace/project scope.
- `409 CONFLICT` - uniqueness conflict, stale update version, invalid state transition.
- `413 PAYLOAD_TOO_LARGE` - body or upload exceeds limit.
- `422 VALIDATION_FAILED` - schema passes JSON parsing but violates domain validation.
- `429 RATE_LIMITED` - request exceeds user/workspace limits.
- `500 INTERNAL_ERROR` - unexpected server error.

### Shared Validation Rules

- `workspaceId`, `teamId`, `issueId`, `projectId`, `cycleId`, `commentId`, `labelId`, `integrationId`, and similar IDs
  must be valid UUIDs.
- All workspace-scoped endpoints must verify `workspaceId` against the authenticated user's active membership.
- All nested resource IDs must belong to the path workspace. Cross-workspace IDs are rejected with `404`.
- Soft-deleted resources are hidden unless an endpoint explicitly restores or exports them.
- String limits:
  - names: 1-120 characters
  - issue title: 1-240 characters
  - markdown body/description: max 100,000 characters
  - slug: 3-63 lowercase letters, numbers, and hyphens
  - team key: 2-6 uppercase alphanumeric characters
- Theme/accent/color fields must reference known semantic theme token names.
- File uploads must use the attachment upload flow; raw multipart upload to entity endpoints is not supported.

### Shared Permission Terms

- **Workspace member:** active `workspace_members` row.
- **Owner/Admin:** workspace role `owner` or `admin`.
- **Team member:** active workspace member with access to the team.
- **Team lead:** `team_members.role = lead`.
- **Guest:** project-scoped workspace member. Guests can only access assigned projects/issues, comment, and edit their
  own scoped issues where allowed by the PRD permission matrix.

## 5.2 Core DTOs

Endpoint responses use these canonical shapes. Implementations may add derived display fields, but must not remove
these fields without versioning.

```ts
type ListResponse<T> = {
  data: T[];
  pageInfo: {
    nextCursor: string | null;
    hasNextPage: boolean;
  };
};

type User = {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  locale: string;
  status: "active" | "suspended";
  createdAt: string;
};

type Workspace = {
  id: string;
  slug: string;
  name: string;
  logoUrl: string | null;
  accent: string;
  plan: "free" | "pro" | "enterprise";
  createdAt: string;
  updatedAt: string;
};

type WorkspaceMember = {
  id: string;
  workspaceId: string;
  user: User;
  role: "owner" | "admin" | "member" | "guest";
  status: "invited" | "active" | "suspended";
  joinedAt: string;
};

type Team = {
  id: string;
  workspaceId: string;
  name: string;
  key: string;
  planningMode: "cycle" | "flow";
  cycleCadence: { intervalWeeks: number; startDay: string };
  createdAt: string;
  updatedAt: string;
};

type WorkflowStatus = {
  id: string;
  workflowId: string;
  name: string;
  category: "backlog" | "started" | "completed" | "canceled";
  color: string;
  wipLimit: number | null;
  sortOrder: number;
};

type WorkflowRule = {
  id: string;
  workflowId: string;
  targetStatusId: string;
  name: string;
  action: "notify_channel" | "set_field" | "auto_assign" | "auto_unassign" | "close_sub_issues";
  config: Record<string, unknown>;
  enabled: boolean;
  sortOrder: number;
};

type Workflow = {
  id: string;
  teamId: string;
  name: string;
  version: number;
  statuses: WorkflowStatus[];
  rules: WorkflowRule[];
  createdAt: string;
  updatedAt: string;
};

type Label = {
  id: string;
  teamId: string | null;
  name: string;
  color: string;
  group: string | null;
  description: string | null;
  createdAt: string;
};

type Issue = {
  id: string;
  workspaceId: string;
  teamId: string;
  identifier: string; // team key + number, e.g. PLT-142
  number: number;
  title: string;
  description: string | null;
  statusId: string;
  priority: "urgent" | "high" | "medium" | "low" | "none";
  assignee: User | null;
  collaborators: User[];
  labels: Label[];
  projectId: string | null;
  cycleId: string | null;
  milestoneId: string | null;
  parentId: string | null;
  dueDate: string | null;
  estimate: number | null;
  startedAt: string | null;
  completedAt: string | null;
  createdBy: User;
  createdAt: string;
  updatedAt: string;
  archivedAt: string | null;
};

type Project = {
  id: string;
  workspaceId: string;
  teamId: string;
  name: string;
  description: string | null;
  status: "planned" | "active" | "paused" | "completed" | "canceled";
  lead: User | null;
  startDate: string | null;
  targetDate: string | null;
  progress: { completed: number; total: number; percent: number };
  createdAt: string;
  updatedAt: string;
};

type Milestone = {
  id: string;
  projectId: string;
  name: string;
  date: string;
  status: "planned" | "reached";
  createdAt: string;
  updatedAt: string;
};

type Cycle = {
  id: string;
  teamId: string;
  name: string;
  number: number;
  startDate: string;
  endDate: string;
  status: "future" | "active" | "completed";
  metrics: {
    issueCount: number;
    completedCount: number;
    estimateTotal: number;
    estimateCompleted: number;
  };
  createdAt: string;
  updatedAt: string;
};

type Comment = {
  id: string;
  issueId: string;
  parentId: string | null;
  author: User;
  body: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

type Activity = {
  id: string;
  issueId: string;
  actor: User;
  type: string;
  fromValue: unknown | null;
  toValue: unknown | null;
  createdAt: string;
};

type IssueRelation = {
  id: string;
  sourceId: string;
  targetId: string;
  type: "blocks" | "blocked_by" | "relates_to" | "duplicate_of";
  createdAt: string;
};

type Attachment = {
  id: string;
  issueId: string | null;
  commentId: string | null;
  uploaderId: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  url: string | null;
  createdAt: string;
};

type Notification = {
  id: string;
  workspaceId: string;
  type: "mention" | "assigned" | "subscribed_change" | "due_reminder" | "cycle_event";
  issueId: string | null;
  cycleId: string | null;
  actor: User | null;
  payload: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
};

type NotificationPreferences = {
  inAppEnabled: boolean;
  emailFrequency: "instant" | "daily" | "weekly" | "off";
  mentionEnabled: boolean;
  assignedEnabled: boolean;
  subscribedEnabled: boolean;
  dueReminderEnabled: boolean;
  cycleEventEnabled: boolean;
  focusUntil: string | null;
  updatedAt: string;
};

type Lens = {
  id: string;
  workspaceId: string;
  teamId: string | null;
  ownerId: string | null;
  name: string;
  description: string | null;
  viewType: "board" | "list" | "spreadsheet" | "timeline";
  filters: Record<string, unknown>;
  grouping: unknown[];
  sort: unknown[];
  isShared: boolean;
  createdAt: string;
  updatedAt: string;
};

type Integration = {
  id: string;
  workspaceId: string;
  type: "github" | "gitlab" | "bitbucket" | "slack" | "discord" | "figma" | "ical" | "webhook";
  enabled: boolean;
  configSummary: Record<string, unknown>;
  createdBy: User;
  createdAt: string;
  updatedAt: string;
};

type AuditLogEntry = {
  id: string;
  workspaceId: string;
  actor: User;
  action: string;
  targetType: string | null;
  targetId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
};

type TeamHealthSnapshot = {
  id: string;
  teamId: string;
  cycleId: string | null;
  snapshotType: "cycle_end" | "weekly" | "on_demand";
  committedPoints: number;
  completedPoints: number;
  carryOverCount: number;
  wipImbalance: { userId: string; inProgressCount: number }[];
  staleCount: number;
  throughput: number;
  snapshotDate: string;
  createdAt: string;
};
```

## 5.3 Authentication and Current User

### POST `/auth/signup`

Create a user with email/password and start email verification.

- Request body:

```ts
{ email: string; password: string; name: string; locale?: string }
```

- Response body:

```ts
{ user: User; verificationRequired: true }
```

- Validation rules: valid email; password meets policy; name 1-120 chars; email unique.
- Permission rules: anonymous only; authenticated users receive `409`.
- Error cases: `409 EMAIL_IN_USE`, `422 WEAK_PASSWORD`, `429 RATE_LIMITED`.

### POST `/auth/login`

Authenticate with email/password.

- Request body:

```ts
{ email: string; password: string }
```

- Response body:

```ts
{ user: User; workspaces: Workspace[] }
```

- Validation rules: valid email; password non-empty.
- Permission rules: anonymous only.
- Error cases: `401 INVALID_CREDENTIALS`, `403 EMAIL_NOT_VERIFIED`, `403 USER_SUSPENDED`.

### POST `/auth/logout`

End the current session.

- Request body: none.
- Response body:

```ts
{ success: true }
```

- Validation rules: none.
- Permission rules: authenticated user.
- Error cases: common `401`.

### GET `/auth/session`

Return the current user, preferences, and accessible workspaces.

- Request body: none.
- Response body:

```ts
{ user: User; workspaces: Workspace[]; currentWorkspaceId: string | null }
```

- Validation rules: none.
- Permission rules: authenticated user.
- Error cases: common `401`.

### POST `/auth/oauth/:provider`

Start or complete OAuth login for `google` or `github`.

- Request body:

```ts
{ code?: string; redirectUri: string; state?: string }
```

- Response body:

```ts
{ authorizationUrl?: string; user?: User; workspaces?: Workspace[] }
```

- Validation rules: `provider` is `google` or `github`; redirect URI is allowlisted.
- Permission rules: anonymous only for login; authenticated users can use account-linking in settings.
- Error cases: `400 INVALID_PROVIDER`, `401 OAUTH_FAILED`, `409 EMAIL_IN_USE`.

### GET `/me`

Return the current user's profile.

- Request body: none.
- Response body:

```ts
{ user: User }
```

- Validation rules: none.
- Permission rules: authenticated user.
- Error cases: common `401`.

### PATCH `/me`

Update the current user's profile.

- Request body:

```ts
{ name?: string; avatarUrl?: string | null; locale?: string }
```

- Response body:

```ts
{ user: User }
```

- Validation rules: at least one field; name 1-120 chars; avatar URL must be from trusted attachment/CDN host.
- Permission rules: authenticated user can update self only.
- Error cases: `422 VALIDATION_FAILED`.

## 5.4 Workspaces and Onboarding

### GET `/workspaces`

List workspaces visible to the current user.

- Request body: none.
- Response body:

```ts
{ data: Workspace[] }
```

- Validation rules: none.
- Permission rules: authenticated user; only active memberships returned.
- Error cases: common `401`.

### POST `/workspaces`

Create a workspace and make the creator the owner.

- Request body:

```ts
{ name: string; slug: string; accent?: string; logoAttachmentId?: string }
```

- Response body:

```ts
{ workspace: Workspace; membership: WorkspaceMember }
```

- Validation rules: unique slug; slug format; name 1-120 chars; accent token known; logo attachment owned by actor.
- Permission rules: authenticated user.
- Error cases: `409 SLUG_TAKEN`, `422 RESERVED_SLUG`, `422 INVALID_ACCENT`.

### GET `/workspaces/slug-availability`

Check whether a workspace slug is available.

- Query params:

```ts
{ slug: string }
```

- Response body:

```ts
{ available: boolean; suggestions: string[] }
```

- Validation rules: slug format.
- Permission rules: authenticated user.
- Error cases: `422 INVALID_SLUG`.

### GET `/workspaces/:workspaceId`

Get workspace details.

- Request body: none.
- Response body:

```ts
{ workspace: Workspace }
```

- Validation rules: valid UUID.
- Permission rules: workspace member.
- Error cases: common `401`, `403`, `404`.

### PATCH `/workspaces/:workspaceId`

Update workspace general settings and branding.

- Request body:

```ts
{ name?: string; slug?: string; accent?: string; logoAttachmentId?: string | null }
```

- Response body:

```ts
{ workspace: Workspace }
```

- Validation rules: at least one field; slug unique; accent token known; logo is an image attachment.
- Permission rules: owner/admin.
- Error cases: `409 SLUG_TAKEN`, `422 INVALID_LOGO`, common permission errors.

### DELETE `/workspaces/:workspaceId`

Soft-delete a workspace.

- Request body:

```ts
{ confirmationName: string }
```

- Response body:

```ts
{ workspaceId: string; deletedAt: string; recoverableUntil: string }
```

- Validation rules: confirmation name must match workspace name.
- Permission rules: owner only.
- Error cases: `403 OWNER_REQUIRED`, `422 CONFIRMATION_MISMATCH`.

### POST `/workspaces/:workspaceId/restore`

Restore a soft-deleted workspace within the recovery window.

- Request body: none.
- Response body:

```ts
{ workspace: Workspace }
```

- Validation rules: workspace is soft-deleted and within 30-day recovery window.
- Permission rules: owner.
- Error cases: `409 NOT_DELETED`, `410 RECOVERY_WINDOW_EXPIRED`.

### POST `/workspaces/:workspaceId/onboarding/apply-template`

Apply role-based starter data.

- Request body:

```ts
{
  role: "engineer" | "designer" | "product" | "operations";
  planningMode: "cycle" | "flow";
  cycleCadence?: { intervalWeeks: number; startDay: string };
  skipSampleProject?: boolean;
}
```

- Response body:

```ts
{ workspace: Workspace; createdLabels: Label[]; createdProject: Project | null }
```

- Validation rules: cadence required for cycle mode; interval 1-8 weeks; can only apply once unless forced by admin tool.
- Permission rules: owner/admin during onboarding.
- Error cases: `409 TEMPLATE_ALREADY_APPLIED`, `422 INVALID_CADENCE`.

### POST `/workspaces/:workspaceId/export`

Request a workspace export.

- Request body:

```ts
{ format: "json_markdown" }
```

- Response body:

```ts
{ exportId: string; status: "queued"; downloadUrl: string | null }
```

- Validation rules: supported format only.
- Permission rules: owner/admin.
- Error cases: `429 EXPORT_RATE_LIMITED`.

### GET `/workspaces/:workspaceId/exports/:exportId`

Check export status.

- Request body: none.
- Response body:

```ts
{ exportId: string; status: "queued" | "running" | "ready" | "failed"; downloadUrl: string | null; expiresAt: string | null }
```

- Validation rules: export belongs to workspace.
- Permission rules: owner/admin.
- Error cases: `404 NOT_FOUND`.

## 5.5 Members, Invites, and Roles

### GET `/workspaces/:workspaceId/members`

List workspace members.

- Query params:

```ts
{ status?: "active" | "invited" | "suspended"; role?: "owner" | "admin" | "member" | "guest"; cursor?: string; limit?: number }
```

- Response body: `ListResponse<WorkspaceMember>`.
- Validation rules: valid status/role.
- Permission rules: workspace member; guests receive only scoped collaborators.
- Error cases: common permission and validation errors.

### POST `/workspaces/:workspaceId/invites`

Invite users to a workspace.

- Request body:

```ts
{
  invites: {
    email: string;
    role: "admin" | "member" | "guest";
    teamIds?: string[];
    projectIds?: string[]; // required for guests
  }[];
}
```

- Response body:

```ts
{ invited: WorkspaceMember[]; skipped: { email: string; reason: string }[] }
```

- Validation rules: max 50 invites; valid emails; guest must include project scope; teams/projects in workspace.
- Permission rules: owner/admin.
- Error cases: `422 GUEST_SCOPE_REQUIRED`, `409 ALREADY_MEMBER`, `429 INVITE_RATE_LIMITED`.

### POST `/invites/:token/accept`

Accept a workspace invite.

- Request body:

```ts
{ name?: string; password?: string }
```

- Response body:

```ts
{ workspace: Workspace; membership: WorkspaceMember }
```

- Validation rules: token unexpired and unused; authenticated user's email must match invite, or body must complete signup.
- Permission rules: invite bearer.
- Error cases: `404 INVALID_INVITE`, `410 INVITE_EXPIRED`, `409 INVITE_ALREADY_ACCEPTED`.

### POST `/workspaces/:workspaceId/invites/:inviteId/resend`

Resend an invite email.

- Request body: none.
- Response body:

```ts
{ inviteId: string; sentAt: string }
```

- Validation rules: invite pending.
- Permission rules: owner/admin.
- Error cases: `409 INVITE_NOT_PENDING`, `429 RATE_LIMITED`.

### DELETE `/workspaces/:workspaceId/invites/:inviteId`

Revoke a pending invite.

- Request body: none.
- Response body:

```ts
{ success: true }
```

- Validation rules: invite pending.
- Permission rules: owner/admin.
- Error cases: `409 INVITE_NOT_PENDING`.

### PATCH `/workspaces/:workspaceId/members/:memberId`

Update a member role or status.

- Request body:

```ts
{ role?: "owner" | "admin" | "member" | "guest"; status?: "active" | "suspended"; projectIds?: string[] }
```

- Response body:

```ts
{ member: WorkspaceMember }
```

- Validation rules: cannot remove last owner; guest must keep at least one project scope; cannot self-suspend.
- Permission rules: owner/admin; only owner can assign owner role.
- Error cases: `409 LAST_OWNER`, `403 OWNER_REQUIRED`, `422 GUEST_SCOPE_REQUIRED`.

### DELETE `/workspaces/:workspaceId/members/:memberId`

Remove a member from a workspace.

- Request body:

```ts
{ reassignIssueAssigneeId?: string | null }
```

- Response body:

```ts
{ success: true; unassignedIssueCount: number }
```

- Validation rules: cannot remove last owner; reassignment user must be active workspace member.
- Permission rules: owner/admin; owner required to remove another owner.
- Error cases: `409 LAST_OWNER`, `422 INVALID_REASSIGNEE`.

## 5.6 Teams and Team Membership

### GET `/workspaces/:workspaceId/teams`

List teams in a workspace.

- Query params: common list query plus `planningMode?: "cycle" | "flow"`.
- Response body: `ListResponse<Team>`.
- Validation rules: valid planning mode.
- Permission rules: workspace member; guests only see teams for scoped projects if needed for display.
- Error cases: common errors.

### POST `/workspaces/:workspaceId/teams`

Create a team.

- Request body:

```ts
{
  name: string;
  key: string;
  planningMode: "cycle" | "flow";
  cycleCadence?: { intervalWeeks: number; startDay: string };
  workflowTemplateId?: string;
}
```

- Response body:

```ts
{ team: Team; workflow: Workflow }
```

- Validation rules: unique key per workspace; cadence required for cycle; workflow template exists.
- Permission rules: owner/admin.
- Error cases: `409 TEAM_KEY_TAKEN`, `422 INVALID_KEY`, `422 INVALID_CADENCE`.

### GET `/workspaces/:workspaceId/teams/:teamId`

Get team details.

- Request body: none.
- Response body:

```ts
{ team: Team; workflow: Workflow }
```

- Validation rules: team belongs to workspace.
- Permission rules: workspace member with team visibility.
- Error cases: common errors.

### PATCH `/workspaces/:workspaceId/teams/:teamId`

Update team settings.

- Request body:

```ts
{ name?: string; key?: string; planningMode?: "cycle" | "flow"; cycleCadence?: { intervalWeeks: number; startDay: string } }
```

- Response body:

```ts
{ team: Team }
```

- Validation rules: key format/unique; switching to flow archives active cycles read-only; switching to cycle requires cadence.
- Permission rules: owner/admin or team lead.
- Error cases: `409 TEAM_KEY_TAKEN`, `409 ACTIVE_CYCLE_CONFLICT`, `422 INVALID_CADENCE`.

### DELETE `/workspaces/:workspaceId/teams/:teamId`

Delete a team.

- Request body:

```ts
{ confirmationKey: string }
```

- Response body:

```ts
{ success: true }
```

- Validation rules: confirmation key matches; team has no active issues unless `force` is added in future admin tooling.
- Permission rules: owner/admin.
- Error cases: `409 TEAM_HAS_ACTIVE_ISSUES`, `422 CONFIRMATION_MISMATCH`.

### GET `/workspaces/:workspaceId/teams/:teamId/members`

List team members.

- Query params: common list query.
- Response body:

```ts
{ data: { id: string; teamId: string; user: User; role: "lead" | "member"; joinedAt: string }[]; pageInfo: { nextCursor: string | null; hasNextPage: boolean } }
```

- Validation rules: team belongs to workspace.
- Permission rules: team-visible workspace member.
- Error cases: common errors.

### POST `/workspaces/:workspaceId/teams/:teamId/members`

Add workspace members to a team.

- Request body:

```ts
{ members: { userId: string; role?: "lead" | "member" }[] }
```

- Response body:

```ts
{ added: { userId: string; role: "lead" | "member" }[] }
```

- Validation rules: users are active workspace members; no duplicate team membership.
- Permission rules: owner/admin or team lead.
- Error cases: `404 USER_NOT_IN_WORKSPACE`, `409 ALREADY_TEAM_MEMBER`.

### PATCH `/workspaces/:workspaceId/teams/:teamId/members/:userId`

Change a team member role.

- Request body:

```ts
{ role: "lead" | "member" }
```

- Response body:

```ts
{ userId: string; role: "lead" | "member" }
```

- Validation rules: at least one lead remains.
- Permission rules: owner/admin or team lead.
- Error cases: `409 LAST_TEAM_LEAD`.

### DELETE `/workspaces/:workspaceId/teams/:teamId/members/:userId`

Remove a user from a team.

- Request body:

```ts
{ reassignIssueAssigneeId?: string | null }
```

- Response body:

```ts
{ success: true; unassignedIssueCount: number }
```

- Validation rules: reassignee must be active team member.
- Permission rules: owner/admin or team lead.
- Error cases: `409 LAST_TEAM_LEAD`, `422 INVALID_REASSIGNEE`.

## 5.7 Workflows, Statuses, and Rules

### GET `/workspaces/:workspaceId/teams/:teamId/workflow`

Get the active workflow.

- Request body: none.
- Response body:

```ts
{ workflow: Workflow }
```

- Validation rules: team belongs to workspace.
- Permission rules: team-visible workspace member.
- Error cases: common errors.

### PUT `/workspaces/:workspaceId/teams/:teamId/workflow`

Replace the workflow structure and rules.

- Request body:

```ts
{
  name: string;
  statuses: {
    id?: string;
    name: string;
    category: "backlog" | "started" | "completed" | "canceled";
    color: string;
    wipLimit?: number | null;
    sortOrder: number;
    remapExistingIssuesToStatusId?: string;
  }[];
  rules: {
    id?: string;
    targetStatusId?: string;
    targetStatusName?: string;
    name: string;
    action: "notify_channel" | "set_field" | "auto_assign" | "auto_unassign" | "close_sub_issues";
    config: Record<string, unknown>;
    enabled: boolean;
    sortOrder: number;
  }[];
}
```

- Response body:

```ts
{ workflow: Workflow }
```

- Validation rules: at least one backlog and one completed status; unique status names; valid color tokens; removing a
  status with issues requires remapping; WIP limit positive if provided; rule config matches action.
- Permission rules: owner/admin or team lead.
- Error cases: `409 STATUS_HAS_ISSUES`, `422 INVALID_RULE_CONFIG`, `422 MISSING_COMPLETED_STATUS`.

### POST `/workspaces/:workspaceId/teams/:teamId/workflow/statuses`

Add one status.

- Request body:

```ts
{ name: string; category: "backlog" | "started" | "completed" | "canceled"; color: string; wipLimit?: number | null; sortOrder: number }
```

- Response body:

```ts
{ status: WorkflowStatus; workflowVersion: number }
```

- Validation rules: unique name; valid category/color; sort order non-negative.
- Permission rules: owner/admin or team lead.
- Error cases: `409 STATUS_NAME_TAKEN`, `422 INVALID_COLOR`.

### PATCH `/workspaces/:workspaceId/teams/:teamId/workflow/statuses/:statusId`

Update one status.

- Request body:

```ts
{ name?: string; category?: "backlog" | "started" | "completed" | "canceled"; color?: string; wipLimit?: number | null; sortOrder?: number }
```

- Response body:

```ts
{ status: WorkflowStatus; workflowVersion: number }
```

- Validation rules: cannot leave workflow without completed/backlog categories; valid WIP limit.
- Permission rules: owner/admin or team lead.
- Error cases: `409 STATUS_NAME_TAKEN`, `422 REQUIRED_STATUS_CATEGORY`.

### DELETE `/workspaces/:workspaceId/teams/:teamId/workflow/statuses/:statusId`

Delete a status.

- Request body:

```ts
{ remapExistingIssuesToStatusId?: string }
```

- Response body:

```ts
{ success: true; remappedIssueCount: number; workflowVersion: number }
```

- Validation rules: cannot delete last backlog or completed status; status with issues requires remap target.
- Permission rules: owner/admin or team lead.
- Error cases: `409 STATUS_HAS_ISSUES`, `422 CANNOT_DELETE_LAST_REQUIRED_STATUS`.

### POST `/workspaces/:workspaceId/teams/:teamId/workflow/rules`

Create a workflow transition rule.

- Request body:

```ts
{ targetStatusId: string; name: string; action: WorkflowRule["action"]; config: Record<string, unknown>; enabled?: boolean; sortOrder?: number }
```

- Response body:

```ts
{ rule: WorkflowRule }
```

- Validation rules: target status in workflow; action config valid; integration-dependent actions require enabled integration.
- Permission rules: owner/admin or team lead.
- Error cases: `422 INVALID_RULE_CONFIG`, `409 INTEGRATION_NOT_ENABLED`.

### PATCH `/workspaces/:workspaceId/teams/:teamId/workflow/rules/:ruleId`

Update a workflow rule.

- Request body:

```ts
{ targetStatusId?: string; name?: string; action?: WorkflowRule["action"]; config?: Record<string, unknown>; enabled?: boolean; sortOrder?: number }
```

- Response body:

```ts
{ rule: WorkflowRule }
```

- Validation rules: same as create.
- Permission rules: owner/admin or team lead.
- Error cases: common validation and permission errors.

### DELETE `/workspaces/:workspaceId/teams/:teamId/workflow/rules/:ruleId`

Delete a workflow rule.

- Request body: none.
- Response body:

```ts
{ success: true }
```

- Validation rules: rule belongs to team workflow.
- Permission rules: owner/admin or team lead.
- Error cases: common errors.

## 5.8 Issues

### GET `/workspaces/:workspaceId/issues`

List issues across the workspace.

- Query params:

```ts
{
  teamId?: string;
  projectId?: string;
  cycleId?: string;
  statusId?: string;
  assigneeId?: string;
  labelIds?: string[];
  priority?: "urgent" | "high" | "medium" | "low" | "none";
  parentId?: string | "null";
  archived?: boolean;
  q?: string;
  sort?: "created_desc" | "updated_desc" | "due_asc" | "priority_desc";
  cursor?: string;
  limit?: number;
}
```

- Response body: `ListResponse<Issue>`.
- Validation rules: referenced filters belong to workspace; no unbounded list; full-text query max 200 chars.
- Permission rules: workspace member; guests only receive scoped project/issues.
- Error cases: `422 INVALID_FILTER`, common errors.

### POST `/workspaces/:workspaceId/issues`

Create an issue.

- Request body:

```ts
{
  teamId: string;
  title: string;
  description?: string | null;
  statusId?: string;
  priority?: "urgent" | "high" | "medium" | "low" | "none";
  assigneeId?: string | null;
  collaboratorIds?: string[];
  labelIds?: string[];
  projectId?: string | null;
  cycleId?: string | null;
  milestoneId?: string | null;
  parentId?: string | null;
  dueDate?: string | null;
  estimate?: number | null;
}
```

- Response body:

```ts
{ issue: Issue; activity: Activity[]; notificationsQueued: number }
```

- Validation rules: title required; team in workspace; status belongs to team workflow or defaults to first backlog
  status; assignee/collaborators active workspace members; labels belong to team/workspace; project/cycle/milestone
  valid; estimate 0-100; parent cannot be self or descendant.
- Permission rules: team member. Guest can create only inside scoped project.
- Error cases: `422 TITLE_REQUIRED`, `422 INVALID_STATUS`, `422 INVALID_PARENT`, `403 GUEST_SCOPE_REQUIRED`.

### GET `/workspaces/:workspaceId/issues/:issueId`

Get an issue detail.

- Request body: none.
- Response body:

```ts
{ issue: Issue; relations: IssueRelation[]; subIssues: Issue[]; attachments: Attachment[] }
```

- Validation rules: issue belongs to workspace.
- Permission rules: workspace member or scoped guest.
- Error cases: common errors.

### PATCH `/workspaces/:workspaceId/issues/:issueId`

Update issue fields.

- Request body:

```ts
{
  title?: string;
  description?: string | null;
  statusId?: string;
  priority?: "urgent" | "high" | "medium" | "low" | "none";
  assigneeId?: string | null;
  collaboratorIds?: string[];
  labelIds?: string[];
  projectId?: string | null;
  cycleId?: string | null;
  milestoneId?: string | null;
  parentId?: string | null;
  dueDate?: string | null;
  estimate?: number | null;
  archived?: boolean;
}
```

- Response body:

```ts
{ issue: Issue; activity: Activity[]; workflowRulesQueued: WorkflowRule[]; notificationsQueued: number }
```

- Validation rules: at least one field; status transition valid; WIP limit may require explicit confirmation in future;
  labels/project/cycle belong to team/workspace; completed status sets `completedAt`; started status sets `startedAt`.
- Permission rules: team member can edit team issues; guest can edit own/scoped issues only; guests cannot bulk edit.
- Error cases: `409 INVALID_STATUS_TRANSITION`, `422 INVALID_FIELD_VALUE`, `403 GUEST_CANNOT_EDIT_FIELD`.

### DELETE `/workspaces/:workspaceId/issues/:issueId`

Soft-delete an issue.

- Request body:

```ts
{ reason?: string }
```

- Response body:

```ts
{ success: true; deletedAt: string }
```

- Validation rules: issue exists and is not already deleted.
- Permission rules: creator, team member with edit rights, owner/admin. Guest can delete own issue only if scoped.
- Error cases: `409 ALREADY_DELETED`.

### POST `/workspaces/:workspaceId/issues/:issueId/restore`

Restore a soft-deleted issue.

- Request body: none.
- Response body:

```ts
{ issue: Issue }
```

- Validation rules: issue is soft-deleted.
- Permission rules: same as delete.
- Error cases: `409 NOT_DELETED`.

### POST `/workspaces/:workspaceId/issues/bulk`

Bulk update issues.

- Request body:

```ts
{
  issueIds: string[];
  patch: {
    statusId?: string;
    assigneeId?: string | null;
    priority?: "urgent" | "high" | "medium" | "low" | "none";
    labelIdsAdd?: string[];
    labelIdsRemove?: string[];
    projectId?: string | null;
    cycleId?: string | null;
    archived?: boolean;
  };
}
```

- Response body:

```ts
{ updated: Issue[]; failed: { issueId: string; code: string; message: string }[] }
```

- Validation rules: 1-100 issue IDs; all issues in workspace; patch has at least one field.
- Permission rules: owner/admin/member in relevant teams; guests cannot bulk edit.
- Error cases: `422 EMPTY_BULK_PATCH`, `403 BULK_EDIT_FORBIDDEN`.

### POST `/workspaces/:workspaceId/issues/:issueId/relations`

Create an issue relation.

- Request body:

```ts
{ targetIssueId: string; type: "blocks" | "blocked_by" | "relates_to" | "duplicate_of" }
```

- Response body:

```ts
{ relation: IssueRelation }
```

- Validation rules: source and target in same workspace; source != target; relation unique.
- Permission rules: edit rights on source issue and view rights on target issue.
- Error cases: `409 RELATION_EXISTS`, `422 SELF_RELATION`.

### DELETE `/workspaces/:workspaceId/issues/:issueId/relations/:relationId`

Delete an issue relation.

- Request body: none.
- Response body:

```ts
{ success: true }
```

- Validation rules: relation belongs to source issue.
- Permission rules: edit rights on source issue.
- Error cases: common errors.

### POST `/workspaces/:workspaceId/issues/:issueId/subscribe`

Subscribe the current user to issue changes.

- Request body: none.
- Response body:

```ts
{ subscribed: true }
```

- Validation rules: issue visible to actor.
- Permission rules: issue view rights.
- Error cases: common errors.

### DELETE `/workspaces/:workspaceId/issues/:issueId/subscribe`

Unsubscribe the current user from issue changes.

- Request body: none.
- Response body:

```ts
{ subscribed: false }
```

- Validation rules: issue visible to actor.
- Permission rules: issue view rights.
- Error cases: common errors.

## 5.9 Labels

### GET `/workspaces/:workspaceId/labels`

List workspace-level and team labels.

- Query params:

```ts
{ teamId?: string; cursor?: string; limit?: number }
```

- Response body: `ListResponse<Label>`.
- Validation rules: team belongs to workspace if provided.
- Permission rules: workspace member; guests receive labels used by scoped projects/issues.
- Error cases: common errors.

### POST `/workspaces/:workspaceId/teams/:teamId/labels`

Create a team label.

- Request body:

```ts
{ name: string; color: string; group?: string | null; description?: string | null }
```

- Response body:

```ts
{ label: Label }
```

- Validation rules: name unique in team; color token known; group max 60 chars.
- Permission rules: owner/admin or team lead.
- Error cases: `409 LABEL_NAME_TAKEN`, `422 INVALID_COLOR`.

### PATCH `/workspaces/:workspaceId/teams/:teamId/labels/:labelId`

Update a label.

- Request body:

```ts
{ name?: string; color?: string; group?: string | null; description?: string | null }
```

- Response body:

```ts
{ label: Label }
```

- Validation rules: label belongs to team; name unique.
- Permission rules: owner/admin or team lead.
- Error cases: common label errors.

### DELETE `/workspaces/:workspaceId/teams/:teamId/labels/:labelId`

Delete a label and remove it from issues.

- Request body: none.
- Response body:

```ts
{ success: true; detachedIssueCount: number }
```

- Validation rules: label belongs to team.
- Permission rules: owner/admin or team lead.
- Error cases: common errors.

## 5.10 Comments, Activity, and Attachments

### GET `/workspaces/:workspaceId/issues/:issueId/comments`

List comments for an issue.

- Query params: common list query.
- Response body: `ListResponse<Comment>`.
- Validation rules: issue belongs to workspace.
- Permission rules: issue view rights.
- Error cases: common errors.

### POST `/workspaces/:workspaceId/issues/:issueId/comments`

Create a comment or threaded reply.

- Request body:

```ts
{ body: string; parentId?: string | null; attachmentIds?: string[] }
```

- Response body:

```ts
{ comment: Comment; activity: Activity; notificationsQueued: number }
```

- Validation rules: body required; parent comment belongs to same issue; attachments belong to actor and issue; mentions
  reference visible workspace users.
- Permission rules: issue comment rights; guests can comment on scoped issues.
- Error cases: `422 EMPTY_COMMENT`, `422 INVALID_PARENT_COMMENT`.

### PATCH `/workspaces/:workspaceId/issues/:issueId/comments/:commentId`

Edit a comment.

- Request body:

```ts
{ body: string }
```

- Response body:

```ts
{ comment: Comment; activity: Activity }
```

- Validation rules: body required; comment not deleted.
- Permission rules: comment author; owner/admin may moderate in future, but MVP edit is author-only.
- Error cases: `403 AUTHOR_REQUIRED`, `409 COMMENT_DELETED`.

### DELETE `/workspaces/:workspaceId/issues/:issueId/comments/:commentId`

Soft-delete a comment.

- Request body: none.
- Response body:

```ts
{ success: true; deletedAt: string; activity: Activity }
```

- Validation rules: comment not already deleted.
- Permission rules: comment author or owner/admin.
- Error cases: `409 COMMENT_ALREADY_DELETED`.

### GET `/workspaces/:workspaceId/issues/:issueId/activity`

List activity entries for an issue.

- Query params: common list query.
- Response body: `ListResponse<Activity>`.
- Validation rules: issue belongs to workspace.
- Permission rules: issue view rights.
- Error cases: common errors.

### POST `/workspaces/:workspaceId/attachments/upload-url`

Create a signed upload URL for an attachment.

- Request body:

```ts
{
  filename: string;
  mimeType: string;
  sizeBytes: number;
  issueId?: string;
  commentId?: string;
}
```

- Response body:

```ts
{ attachmentId: string; uploadUrl: string; headers: Record<string, string>; expiresAt: string }
```

- Validation rules: filename required; MIME allowlist; size max from plan; issue/comment target visible if provided.
- Permission rules: authenticated workspace member with target access.
- Error cases: `413 FILE_TOO_LARGE`, `422 MIME_NOT_ALLOWED`.

### POST `/workspaces/:workspaceId/attachments/:attachmentId/complete`

Mark an uploaded attachment as ready.

- Request body:

```ts
{ storageKey: string }
```

- Response body:

```ts
{ attachment: Attachment }
```

- Validation rules: attachment belongs to actor; object exists in storage; virus scan passed or queued.
- Permission rules: uploader.
- Error cases: `409 UPLOAD_NOT_FOUND`, `422 VIRUS_SCAN_FAILED`.

### DELETE `/workspaces/:workspaceId/attachments/:attachmentId`

Delete an attachment.

- Request body: none.
- Response body:

```ts
{ success: true }
```

- Validation rules: attachment belongs to workspace.
- Permission rules: uploader, issue editor, or owner/admin.
- Error cases: common errors.

## 5.11 Projects, Milestones, and Roadmap

### GET `/workspaces/:workspaceId/projects`

List projects.

- Query params:

```ts
{ teamId?: string; status?: "planned" | "active" | "paused" | "completed" | "canceled"; q?: string; cursor?: string; limit?: number }
```

- Response body: `ListResponse<Project>`.
- Validation rules: valid status; team belongs to workspace.
- Permission rules: workspace member; guests only see scoped projects.
- Error cases: common errors.

### POST `/workspaces/:workspaceId/projects`

Create a project.

- Request body:

```ts
{ teamId: string; name: string; description?: string | null; status?: Project["status"]; leadId?: string | null; startDate?: string | null; targetDate?: string | null }
```

- Response body:

```ts
{ project: Project }
```

- Validation rules: team belongs to workspace; lead active workspace member; target date not before start date.
- Permission rules: team member; guests cannot create projects.
- Error cases: `422 INVALID_DATE_RANGE`, `403 GUEST_FORBIDDEN`.

### GET `/workspaces/:workspaceId/projects/:projectId`

Get project detail.

- Request body: none.
- Response body:

```ts
{ project: Project; milestones: Milestone[] }
```

- Validation rules: project belongs to workspace.
- Permission rules: project view rights.
- Error cases: common errors.

### PATCH `/workspaces/:workspaceId/projects/:projectId`

Update a project.

- Request body:

```ts
{ name?: string; description?: string | null; status?: Project["status"]; leadId?: string | null; startDate?: string | null; targetDate?: string | null }
```

- Response body:

```ts
{ project: Project }
```

- Validation rules: at least one field; valid date range; lead in workspace.
- Permission rules: team member; guests cannot edit project metadata.
- Error cases: common validation errors.

### DELETE `/workspaces/:workspaceId/projects/:projectId`

Delete a project.

- Request body:

```ts
{ unlinkIssues?: boolean }
```

- Response body:

```ts
{ success: true; unlinkedIssueCount: number }
```

- Validation rules: if project has issues, `unlinkIssues` must be true.
- Permission rules: owner/admin or team lead.
- Error cases: `409 PROJECT_HAS_ISSUES`.

### POST `/workspaces/:workspaceId/projects/:projectId/milestones`

Create a milestone.

- Request body:

```ts
{ name: string; date: string; status?: "planned" | "reached" }
```

- Response body:

```ts
{ milestone: Milestone }
```

- Validation rules: name required; valid date; date outside project range returns warning metadata in response in future.
- Permission rules: project edit rights.
- Error cases: common validation errors.

### PATCH `/workspaces/:workspaceId/projects/:projectId/milestones/:milestoneId`

Update a milestone.

- Request body:

```ts
{ name?: string; date?: string; status?: "planned" | "reached" }
```

- Response body:

```ts
{ milestone: Milestone }
```

- Validation rules: milestone belongs to project; at least one field.
- Permission rules: project edit rights.
- Error cases: common errors.

### DELETE `/workspaces/:workspaceId/projects/:projectId/milestones/:milestoneId`

Delete a milestone.

- Request body:

```ts
{ unlinkIssues?: boolean }
```

- Response body:

```ts
{ success: true; unlinkedIssueCount: number }
```

- Validation rules: if milestone has issues, `unlinkIssues` must be true.
- Permission rules: project edit rights.
- Error cases: `409 MILESTONE_HAS_ISSUES`.

### GET `/workspaces/:workspaceId/roadmap`

Return roadmap timeline data.

- Query params:

```ts
{ teamId?: string; projectId?: string; zoom?: "week" | "month" | "quarter"; from?: string; to?: string }
```

- Response body:

```ts
{ projects: Project[]; milestones: Milestone[]; issues: Issue[]; zoom: "week" | "month" | "quarter" }
```

- Validation rules: date range max 18 months; referenced team/project in workspace.
- Permission rules: workspace member; guests receive scoped projects only.
- Error cases: `422 DATE_RANGE_TOO_LARGE`.

### PATCH `/workspaces/:workspaceId/roadmap/items`

Persist roadmap drag/reschedule changes.

- Request body:

```ts
{ items: ({ type: "project"; id: string; startDate?: string | null; targetDate?: string | null } | { type: "milestone"; id: string; date: string } | { type: "issue"; id: string; dueDate: string | null })[] }
```

- Response body:

```ts
{ projects: Project[]; milestones: Milestone[]; issues: Issue[] }
```

- Validation rules: max 50 items; all items in workspace; valid date ranges.
- Permission rules: edit rights for each item.
- Error cases: `422 INVALID_DATE_RANGE`, `403 PARTIAL_FORBIDDEN`.

### POST `/workspaces/:workspaceId/roadmap/share-links`

Create a read-only roadmap link.

- Request body:

```ts
{ teamId?: string; projectId?: string; expiresAt?: string | null; filters?: Record<string, unknown> }
```

- Response body:

```ts
{ token: string; url: string; expiresAt: string | null }
```

- Validation rules: target scope in workspace; expiry must be in the future.
- Permission rules: owner/admin/team lead or project lead.
- Error cases: `422 INVALID_EXPIRY`.

### GET `/roadmap-shares/:token`

Read a shared roadmap without authentication.

- Request body: none.
- Response body:

```ts
{ workspaceName: string; projects: Project[]; milestones: Milestone[]; issues: Issue[]; readOnly: true }
```

- Validation rules: token exists and is not expired/revoked.
- Permission rules: token bearer; returns read-only data only.
- Error cases: `404 INVALID_SHARE_TOKEN`, `410 SHARE_EXPIRED`.

## 5.12 Cycles and Flow Mode

### GET `/workspaces/:workspaceId/teams/:teamId/cycles`

List cycles.

- Query params:

```ts
{ status?: "future" | "active" | "completed"; cursor?: string; limit?: number }
```

- Response body: `ListResponse<Cycle>`.
- Validation rules: team belongs to workspace.
- Permission rules: team-visible workspace member.
- Error cases: common errors.

### POST `/workspaces/:workspaceId/teams/:teamId/cycles`

Create or start a cycle.

- Request body:

```ts
{ name?: string; startDate: string; endDate: string; status?: "future" | "active" }
```

- Response body:

```ts
{ cycle: Cycle }
```

- Validation rules: team planning mode is `cycle`; end after start; no second active cycle unless workspace config allows.
- Permission rules: owner/admin or team lead.
- Error cases: `409 ACTIVE_CYCLE_EXISTS`, `409 TEAM_IN_FLOW_MODE`, `422 INVALID_DATE_RANGE`.

### GET `/workspaces/:workspaceId/teams/:teamId/cycles/:cycleId`

Get a cycle dashboard.

- Request body: none.
- Response body:

```ts
{ cycle: Cycle; issues: Issue[]; loadByAssignee: { user: User | null; estimate: number; issueCount: number }[] }
```

- Validation rules: cycle belongs to team.
- Permission rules: team-visible workspace member.
- Error cases: common errors.

### PATCH `/workspaces/:workspaceId/teams/:teamId/cycles/:cycleId`

Update cycle metadata or status.

- Request body:

```ts
{ name?: string; startDate?: string; endDate?: string; status?: "future" | "active" | "completed" }
```

- Response body:

```ts
{ cycle: Cycle }
```

- Validation rules: valid date range; only one active cycle; completed cycles become read-only for scope changes.
- Permission rules: owner/admin or team lead.
- Error cases: `409 ACTIVE_CYCLE_EXISTS`, `409 CYCLE_COMPLETED`.

### POST `/workspaces/:workspaceId/teams/:teamId/cycles/:cycleId/issues`

Add issues to a cycle.

- Request body:

```ts
{ issueIds: string[] }
```

- Response body:

```ts
{ cycle: Cycle; issues: Issue[] }
```

- Validation rules: 1-100 issues; issues belong to team; cycle not completed.
- Permission rules: team member; guests cannot scope cycles.
- Error cases: `409 CYCLE_COMPLETED`, `422 ISSUE_TEAM_MISMATCH`.

### DELETE `/workspaces/:workspaceId/teams/:teamId/cycles/:cycleId/issues/:issueId`

Remove an issue from a cycle.

- Request body: none.
- Response body:

```ts
{ cycle: Cycle; issue: Issue }
```

- Validation rules: issue belongs to cycle.
- Permission rules: team member; guests cannot scope cycles.
- Error cases: common errors.

### GET `/workspaces/:workspaceId/teams/:teamId/flow`

Return Flow mode stream data.

- Query params:

```ts
{ statusGroup?: "backlog" | "now" | "done"; cursor?: string; limit?: number }
```

- Response body:

```ts
{ team: Team; columns: { key: "backlog" | "now" | "done"; issues: Issue[]; wipLimit: number | null }[] }
```

- Validation rules: team in flow mode.
- Permission rules: team-visible workspace member.
- Error cases: `409 TEAM_IN_CYCLE_MODE`.

## 5.13 Search, Filters, and Lenses

### GET `/workspaces/:workspaceId/search`

Global workspace search for command palette and search pages.

- Query params:

```ts
{ q: string; types?: ("issue" | "project" | "team" | "person" | "doc")[]; teamId?: string; limit?: number }
```

- Response body:

```ts
{ results: { type: string; id: string; title: string; subtitle?: string; url: string; score: number; entity: unknown }[] }
```

- Validation rules: query 1-200 chars; limit max 50; types valid.
- Permission rules: workspace member; guests receive scoped results only.
- Error cases: `422 QUERY_REQUIRED`.

### POST `/workspaces/:workspaceId/filters/preview`

Preview advanced filters without saving a lens.

- Request body:

```ts
{ filters: Record<string, unknown>; grouping?: unknown[]; sort?: unknown[]; viewType?: Lens["viewType"]; teamId?: string }
```

- Response body:

```ts
{ issues: Issue[]; totalCount: number; normalizedFilters: Record<string, unknown> }
```

- Validation rules: filter grammar valid; referenced fields/operators allowed; relative date tokens parse.
- Permission rules: workspace member; scoped guest restrictions apply.
- Error cases: `422 INVALID_FILTER_GRAMMAR`.

### GET `/workspaces/:workspaceId/lenses`

List saved lenses.

- Query params:

```ts
{ teamId?: string; ownerId?: string; shared?: boolean; cursor?: string; limit?: number }
```

- Response body: `ListResponse<Lens>`.
- Validation rules: team/owner in workspace.
- Permission rules: workspace member; guests only see shared lenses for scoped project if allowed.
- Error cases: common errors.

### POST `/workspaces/:workspaceId/lenses`

Create a lens.

- Request body:

```ts
{ teamId?: string | null; name: string; description?: string | null; viewType: Lens["viewType"]; filters: Record<string, unknown>; grouping?: unknown[]; sort?: unknown[]; isShared?: boolean }
```

- Response body:

```ts
{ lens: Lens }
```

- Validation rules: valid filter grammar; shared lens requires teamId; name unique per owner/team.
- Permission rules: workspace member for personal lens; team lead/admin for shared team lens.
- Error cases: `409 LENS_NAME_TAKEN`, `422 SHARED_LENS_REQUIRES_TEAM`.

### GET `/workspaces/:workspaceId/lenses/:lensId`

Get a lens.

- Request body: none.
- Response body:

```ts
{ lens: Lens }
```

- Validation rules: lens belongs to workspace.
- Permission rules: owner, team member for shared lens, or admin.
- Error cases: common errors.

### PATCH `/workspaces/:workspaceId/lenses/:lensId`

Update a lens.

- Request body:

```ts
{ name?: string; description?: string | null; viewType?: Lens["viewType"]; filters?: Record<string, unknown>; grouping?: unknown[]; sort?: unknown[]; isShared?: boolean }
```

- Response body:

```ts
{ lens: Lens }
```

- Validation rules: valid filter grammar; name unique in scope.
- Permission rules: lens owner for personal lens; team lead/admin for shared lens.
- Error cases: common lens errors.

### DELETE `/workspaces/:workspaceId/lenses/:lensId`

Delete a lens.

- Request body: none.
- Response body:

```ts
{ success: true }
```

- Validation rules: lens belongs to workspace.
- Permission rules: lens owner for personal lens; team lead/admin for shared lens.
- Error cases: common errors.

## 5.14 Notifications and Preferences

### GET `/workspaces/:workspaceId/notifications`

List current user's notifications in a workspace.

- Query params:

```ts
{ unreadOnly?: boolean; type?: Notification["type"]; cursor?: string; limit?: number }
```

- Response body: `ListResponse<Notification>`.
- Validation rules: valid type.
- Permission rules: current user's notifications only.
- Error cases: common errors.

### PATCH `/workspaces/:workspaceId/notifications/:notificationId`

Mark a notification read or unread.

- Request body:

```ts
{ read: boolean }
```

- Response body:

```ts
{ notification: Notification }
```

- Validation rules: notification belongs to current user and workspace.
- Permission rules: notification owner.
- Error cases: common errors.

### POST `/workspaces/:workspaceId/notifications/mark-all-read`

Mark all current user's workspace notifications as read.

- Request body:

```ts
{ before?: string }
```

- Response body:

```ts
{ updatedCount: number }
```

- Validation rules: `before` valid timestamp if supplied.
- Permission rules: current user only.
- Error cases: common errors.

### GET `/notification-preferences`

Get current user's notification preferences.

- Request body: none.
- Response body:

```ts
{
  preferences: {
    inAppEnabled: boolean;
    emailFrequency: "instant" | "daily" | "weekly" | "off";
    mentionEnabled: boolean;
    assignedEnabled: boolean;
    subscribedEnabled: boolean;
    dueReminderEnabled: boolean;
    cycleEventEnabled: boolean;
    focusUntil: string | null;
  };
}
```

- Validation rules: none.
- Permission rules: authenticated user.
- Error cases: common `401`.

### PATCH `/notification-preferences`

Update current user's notification preferences.

- Request body:

```ts
{
  inAppEnabled?: boolean;
  emailFrequency?: "instant" | "daily" | "weekly" | "off";
  mentionEnabled?: boolean;
  assignedEnabled?: boolean;
  subscribedEnabled?: boolean;
  dueReminderEnabled?: boolean;
  cycleEventEnabled?: boolean;
  focusUntil?: string | null;
}
```

- Response body:

```ts
{ preferences: NotificationPreferences }
```

- Validation rules: at least one field; focusUntil must be future or null.
- Permission rules: current user only.
- Error cases: `422 INVALID_FOCUS_UNTIL`.

## 5.15 Integrations, Webhooks, and Calendar Feeds

### GET `/workspaces/:workspaceId/integrations`

List workspace integrations.

- Query params:

```ts
{ type?: "github" | "gitlab" | "bitbucket" | "slack" | "discord" | "figma" | "ical" | "webhook" }
```

- Response body:

```ts
{ data: Integration[] }
```

- Validation rules: valid type.
- Permission rules: workspace member can view enabled integration summaries; secrets never returned.
- Error cases: common errors.

### POST `/workspaces/:workspaceId/integrations`

Create or connect an integration.

- Request body:

```ts
{ type: Integration["type"]; config: Record<string, unknown>; enabled?: boolean }
```

- Response body:

```ts
{ integration: Integration; authorizationUrl?: string }
```

- Validation rules: one integration per type unless type is `webhook`; config schema valid; secrets encrypted server-side.
- Permission rules: owner/admin.
- Error cases: `409 INTEGRATION_EXISTS`, `422 INVALID_INTEGRATION_CONFIG`.

### PATCH `/workspaces/:workspaceId/integrations/:integrationId`

Update integration settings.

- Request body:

```ts
{ config?: Record<string, unknown>; enabled?: boolean }
```

- Response body:

```ts
{ integration: Integration }
```

- Validation rules: config schema valid; cannot enable incomplete integration.
- Permission rules: owner/admin.
- Error cases: `409 INTEGRATION_INCOMPLETE`, `422 INVALID_INTEGRATION_CONFIG`.

### DELETE `/workspaces/:workspaceId/integrations/:integrationId`

Disconnect an integration.

- Request body: none.
- Response body:

```ts
{ success: true }
```

- Validation rules: integration belongs to workspace.
- Permission rules: owner/admin.
- Error cases: common errors.

### POST `/integrations/:provider/callback`

OAuth or app callback for GitHub, GitLab, Bitbucket, Slack, Discord, or Figma.

- Request body:

```ts
{ code?: string; state: string; installationId?: string }
```

- Response body:

```ts
{ success: true; workspaceId: string; integrationId: string }
```

- Validation rules: provider valid; state signed and unexpired; installation belongs to expected workspace.
- Permission rules: signed callback state.
- Error cases: `400 INVALID_PROVIDER`, `401 INVALID_STATE`, `422 CALLBACK_EXCHANGE_FAILED`.

### POST `/integrations/webhooks/:provider`

Receive inbound provider webhooks.

- Request body: provider-defined payload.
- Response body:

```ts
{ received: true }
```

- Validation rules: signature valid; provider enabled; event schema recognized.
- Permission rules: signed provider request.
- Error cases: `401 INVALID_SIGNATURE`, `404 INTEGRATION_NOT_FOUND`, `422 UNSUPPORTED_EVENT`.

### POST `/workspaces/:workspaceId/webhooks/test`

Send a test outbound webhook.

- Request body:

```ts
{ url: string; secret?: string }
```

- Response body:

```ts
{ success: boolean; statusCode?: number; error?: string }
```

- Validation rules: HTTPS URL; private network URLs blocked.
- Permission rules: owner/admin.
- Error cases: `422 INVALID_WEBHOOK_URL`.

### GET `/workspaces/:workspaceId/calendar.ics`

Return an iCal feed for cycles, milestones, and issue due dates.

- Query params:

```ts
{ token: string; teamId?: string }
```

- Response body: `text/calendar`.
- Validation rules: token valid; team belongs to workspace.
- Permission rules: calendar token bearer.
- Error cases: `401 INVALID_CALENDAR_TOKEN`, `410 TOKEN_REVOKED`.

### POST `/workspaces/:workspaceId/calendar-tokens`

Create or rotate a calendar feed token.

- Request body:

```ts
{ teamId?: string | null; rotate?: boolean }
```

- Response body:

```ts
{ url: string; tokenCreatedAt: string }
```

- Validation rules: team in workspace if provided.
- Permission rules: workspace member for personal feed; owner/admin for workspace-wide feed.
- Error cases: common errors.

## 5.16 Admin, Billing, SSO, and Audit

### GET `/workspaces/:workspaceId/audit-log`

List admin audit log entries.

- Query params:

```ts
{ actorId?: string; action?: string; targetType?: string; from?: string; to?: string; cursor?: string; limit?: number }
```

- Response body:

```ts
{ data: AuditLogEntry[]; pageInfo: { nextCursor: string | null; hasNextPage: boolean } }
```

- Validation rules: date range valid and max 1 year.
- Permission rules: owner/admin.
- Error cases: `422 DATE_RANGE_TOO_LARGE`.

### GET `/workspaces/:workspaceId/billing`

Get billing summary.

- Request body: none.
- Response body:

```ts
{ plan: "free" | "pro" | "enterprise"; seatsUsed: number; seatsIncluded: number; billingStatus: "active" | "trialing" | "past_due" | "canceled"; portalUrl?: string }
```

- Validation rules: billing customer exists or free plan defaults are returned.
- Permission rules: owner/admin.
- Error cases: common errors.

### POST `/workspaces/:workspaceId/billing/checkout`

Create a billing checkout session.

- Request body:

```ts
{ plan: "pro" | "enterprise"; seats: number; successUrl: string; cancelUrl: string }
```

- Response body:

```ts
{ checkoutUrl: string }
```

- Validation rules: seats >= active members; URLs allowlisted.
- Permission rules: owner/admin.
- Error cases: `422 INVALID_SEAT_COUNT`, `422 INVALID_REDIRECT_URL`.

### POST `/billing/webhook`

Receive billing provider webhook.

- Request body: provider-defined payload.
- Response body:

```ts
{ received: true }
```

- Validation rules: provider signature valid; event recognized.
- Permission rules: signed provider request.
- Error cases: `401 INVALID_SIGNATURE`, `422 UNSUPPORTED_EVENT`.

### GET `/workspaces/:workspaceId/sso`

Get SSO configuration summary.

- Request body: none.
- Response body:

```ts
{ enabled: boolean; providers: { type: "google" | "github" | "oidc"; domain?: string; configuredAt: string }[] }
```

- Validation rules: none.
- Permission rules: owner/admin.
- Error cases: common errors.

### PUT `/workspaces/:workspaceId/sso`

Configure MVP SSO.

- Request body:

```ts
{ providers: { type: "google" | "github"; domain?: string; enabled: boolean }[] }
```

- Response body:

```ts
{ enabled: boolean; providers: { type: "google" | "github"; domain?: string; configuredAt: string }[] }
```

- Validation rules: provider valid; domain verified for domain-restricted SSO.
- Permission rules: owner/admin.
- Error cases: `422 DOMAIN_NOT_VERIFIED`, `422 INVALID_PROVIDER`.

## 5.17 Team Health and Reporting

### GET `/workspaces/:workspaceId/teams/:teamId/health`

Return deterministic team health metrics.

- Query params:

```ts
{ cycleId?: string; from?: string; to?: string }
```

- Response body:

```ts
{
  cycleLoad: { committedPoints: number; completedPoints: number };
  carryOverRate: number;
  wipImbalance: { user: User; inProgressCount: number; wipLimit: number | null }[];
  staleIssueDrift: { staleCount: number; thresholdDays: number };
  throughputTrend: { weekStart: string; completedCount: number }[];
}
```

- Validation rules: team belongs to workspace; date range max 1 year; cycle belongs to team.
- Permission rules: team-visible workspace member; guests cannot view health dashboards.
- Error cases: `403 GUEST_FORBIDDEN`, `422 DATE_RANGE_TOO_LARGE`.

### POST `/workspaces/:workspaceId/teams/:teamId/health/snapshots`

Create an on-demand health snapshot.

- Request body:

```ts
{ snapshotType: "on_demand"; cycleId?: string | null; snapshotDate?: string }
```

- Response body:

```ts
{ snapshot: TeamHealthSnapshot }
```

- Validation rules: one on-demand snapshot per team per hour; cycle belongs to team.
- Permission rules: owner/admin or team lead.
- Error cases: `429 SNAPSHOT_RATE_LIMITED`.

## 5.18 Realtime and System Support

### GET `/workspaces/:workspaceId/events`

Subscribe to workspace Server-Sent Events for issue, notification, and planning updates.

- Query params:

```ts
{ lastEventId?: string }
```

- Response body: `text/event-stream`.
- Validation rules: workspace membership; lastEventId valid if supplied.
- Permission rules: workspace member. Events are filtered by the user's issue/project visibility.
- Error cases: `401 UNAUTHENTICATED`, `403 FORBIDDEN`.

### GET `/healthz`

Basic service health check.

- Request body: none.
- Response body:

```ts
{ status: "ok"; version: string; timestamp: string }
```

- Validation rules: none.
- Permission rules: public.
- Error cases: `500 INTERNAL_ERROR` if unhealthy.

### GET `/readyz`

Readiness check for database, cache, and queue dependencies.

- Request body: none.
- Response body:

```ts
{ status: "ready" | "not_ready"; checks: { database: string; cache: string; queue: string } }
```

- Validation rules: none.
- Permission rules: internal network or deployment platform only.
- Error cases: `503 SERVICE_UNAVAILABLE`.

## 5.19 Endpoint Coverage Matrix

| Feature | Endpoints |
|---|---|
| Auth and user profile | `/auth/*`, `/me` |
| Workspace creation, branding, export | `/workspaces`, `/workspaces/:workspaceId`, `/workspaces/:workspaceId/export` |
| Onboarding | `/workspaces/:workspaceId/onboarding/apply-template` |
| Members and roles | `/workspaces/:workspaceId/members`, `/workspaces/:workspaceId/invites`, `/invites/:token/accept` |
| Teams | `/workspaces/:workspaceId/teams/*` |
| Workflows and custom rules | `/workspaces/:workspaceId/teams/:teamId/workflow/*` |
| Issues, relations, subscriptions | `/workspaces/:workspaceId/issues/*` |
| Labels | `/workspaces/:workspaceId/labels`, `/workspaces/:workspaceId/teams/:teamId/labels/*` |
| Comments, activity, attachments | `/workspaces/:workspaceId/issues/:issueId/comments`, `/activity`, `/attachments/*` |
| Projects and milestones | `/workspaces/:workspaceId/projects/*` |
| Roadmap and share links | `/workspaces/:workspaceId/roadmap`, `/roadmap-shares/:token` |
| Cycles and Flow mode | `/workspaces/:workspaceId/teams/:teamId/cycles/*`, `/flow` |
| Search, filters, lenses | `/workspaces/:workspaceId/search`, `/filters/preview`, `/lenses/*` |
| Notifications | `/workspaces/:workspaceId/notifications/*`, `/notification-preferences` |
| Integrations and calendar | `/workspaces/:workspaceId/integrations/*`, `/integrations/*`, `/calendar.ics` |
| Admin, billing, SSO, audit | `/audit-log`, `/billing/*`, `/sso` |
| Team Health | `/workspaces/:workspaceId/teams/:teamId/health/*` |
| Realtime and system | `/events`, `/healthz`, `/readyz` |
