export type ID = string;
export type ISODate = string;
export type ISODateTime = string;

export type WorkspaceRole = "owner" | "admin" | "member" | "guest";
export type MembershipStatus = "invited" | "active" | "suspended";
export type TeamRole = "lead" | "member";
export type PlanningMode = "cycle" | "flow";
export type WorkspacePlan = "free" | "pro" | "enterprise";
export type StatusCategory = "backlog" | "started" | "completed" | "canceled";
export type IssuePriority = "urgent" | "high" | "medium" | "low" | "none";
export type ProjectStatus = "planned" | "active" | "paused" | "completed" | "canceled";
export type MilestoneStatus = "planned" | "reached";
export type CycleStatus = "future" | "active" | "completed";
export type ViewType = "board" | "list" | "spreadsheet" | "timeline";
export type NotificationType = "mention" | "assigned" | "subscribed_change" | "due_reminder" | "cycle_event";
export type IssueRelationType = "blocks" | "blocked_by" | "relates_to" | "duplicate_of";
export type IntegrationType = "github" | "gitlab" | "bitbucket" | "slack" | "discord" | "figma" | "ical" | "webhook";
export type WorkflowRuleAction = "notify_channel" | "set_field" | "auto_assign" | "auto_unassign" | "close_sub_issues";

export type ListResponse<T> = {
  data: T[];
  pageInfo: {
    nextCursor: string | null;
    hasNextPage: boolean;
  };
};

export type ApiFieldErrors = Record<string, string[]>;

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    fieldErrors?: ApiFieldErrors;
    requestId: string;
  };
};

export type User = {
  id: ID;
  email: string;
  name: string;
  avatarUrl: string | null;
  locale: string;
  status: "active" | "suspended";
  createdAt: ISODateTime;
};

export type Workspace = {
  id: ID;
  slug: string;
  name: string;
  logoUrl: string | null;
  accent: string;
  plan: WorkspacePlan;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type WorkspaceMember = {
  id: ID;
  workspaceId: ID;
  user: User;
  role: WorkspaceRole;
  status: MembershipStatus;
  joinedAt: ISODateTime;
};

export type Team = {
  id: ID;
  workspaceId: ID;
  name: string;
  key: string;
  planningMode: PlanningMode;
  cycleCadence: {
    intervalWeeks: number;
    startDay: string;
  };
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type TeamMember = {
  id: ID;
  teamId: ID;
  user: User;
  role: TeamRole;
  joinedAt: ISODateTime;
};

export type WorkflowStatus = {
  id: ID;
  workflowId: ID;
  name: string;
  category: StatusCategory;
  color: string;
  wipLimit: number | null;
  sortOrder: number;
};

export type WorkflowRule = {
  id: ID;
  workflowId: ID;
  targetStatusId: ID;
  name: string;
  action: WorkflowRuleAction;
  config: Record<string, unknown>;
  enabled: boolean;
  sortOrder: number;
};

export type Workflow = {
  id: ID;
  teamId: ID;
  name: string;
  version: number;
  statuses: WorkflowStatus[];
  rules: WorkflowRule[];
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type Label = {
  id: ID;
  teamId: ID | null;
  name: string;
  color: string;
  group: string | null;
  description: string | null;
  createdAt: ISODateTime;
};

export type Issue = {
  id: ID;
  workspaceId: ID;
  teamId: ID;
  identifier: string;
  number: number;
  title: string;
  description: string | null;
  statusId: ID;
  priority: IssuePriority;
  assignee: User | null;
  collaborators: User[];
  labels: Label[];
  projectId: ID | null;
  cycleId: ID | null;
  milestoneId: ID | null;
  parentId: ID | null;
  dueDate: ISODate | null;
  estimate: number | null;
  startedAt: ISODateTime | null;
  completedAt: ISODateTime | null;
  createdBy: User;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
  archivedAt: ISODateTime | null;
};

export type IssueRelation = {
  id: ID;
  sourceId: ID;
  targetId: ID;
  type: IssueRelationType;
  createdAt: ISODateTime;
};

export type Attachment = {
  id: ID;
  issueId: ID | null;
  commentId: ID | null;
  uploaderId: ID;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  url: string | null;
  createdAt: ISODateTime;
};

export type Project = {
  id: ID;
  workspaceId: ID;
  teamId: ID;
  name: string;
  description: string | null;
  status: ProjectStatus;
  lead: User | null;
  startDate: ISODate | null;
  targetDate: ISODate | null;
  progress: {
    completed: number;
    total: number;
    percent: number;
  };
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type Milestone = {
  id: ID;
  projectId: ID;
  name: string;
  date: ISODate;
  status: MilestoneStatus;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type Cycle = {
  id: ID;
  teamId: ID;
  name: string;
  number: number;
  startDate: ISODate;
  endDate: ISODate;
  status: CycleStatus;
  metrics: {
    issueCount: number;
    completedCount: number;
    estimateTotal: number;
    estimateCompleted: number;
  };
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type Comment = {
  id: ID;
  issueId: ID;
  parentId: ID | null;
  author: User;
  body: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
  deletedAt: ISODateTime | null;
};

export type Activity = {
  id: ID;
  issueId: ID;
  actor: User;
  type: string;
  fromValue: unknown | null;
  toValue: unknown | null;
  createdAt: ISODateTime;
};

export type Notification = {
  id: ID;
  workspaceId: ID;
  type: NotificationType;
  issueId: ID | null;
  cycleId: ID | null;
  actor: User | null;
  payload: Record<string, unknown>;
  readAt: ISODateTime | null;
  createdAt: ISODateTime;
};

export type NotificationPreferences = {
  inAppEnabled: boolean;
  emailFrequency: "instant" | "daily" | "weekly" | "off";
  mentionEnabled: boolean;
  assignedEnabled: boolean;
  subscribedEnabled: boolean;
  dueReminderEnabled: boolean;
  cycleEventEnabled: boolean;
  focusUntil: ISODateTime | null;
  updatedAt: ISODateTime;
};

export type Lens = {
  id: ID;
  workspaceId: ID;
  teamId: ID | null;
  ownerId: ID | null;
  name: string;
  description: string | null;
  viewType: ViewType;
  filters: Record<string, unknown>;
  grouping: unknown[];
  sort: unknown[];
  isShared: boolean;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type Integration = {
  id: ID;
  workspaceId: ID;
  type: IntegrationType;
  enabled: boolean;
  configSummary: Record<string, unknown>;
  createdBy: User;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
};

export type AuditLogEntry = {
  id: ID;
  workspaceId: ID;
  actor: User;
  action: string;
  targetType: string | null;
  targetId: ID | null;
  metadata: Record<string, unknown>;
  createdAt: ISODateTime;
};

export type TeamHealthSnapshot = {
  id: ID;
  teamId: ID;
  cycleId: ID | null;
  snapshotType: "cycle_end" | "weekly" | "on_demand";
  committedPoints: number;
  completedPoints: number;
  carryOverCount: number;
  wipImbalance: {
    userId: ID;
    inProgressCount: number;
  }[];
  staleCount: number;
  throughput: number;
  snapshotDate: ISODate;
  createdAt: ISODateTime;
};

export type WorkspaceContext = {
  user: User;
  workspace: Workspace;
  membership: WorkspaceMember;
  teams: Team[];
  lenses: Lens[];
};
