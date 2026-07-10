import type {
  Activity,
  Cycle,
  Issue,
  Label,
  Lens,
  Milestone,
  Notification,
  Project,
  Team,
  TeamHealthSnapshot,
  User,
  Workflow,
  Workspace,
  WorkspaceContext,
  WorkspaceMember,
} from "@/lib/tempo/types";

const now = "2026-07-09T00:00:00.000Z";

export const mockUsers: User[] = [
  {
    id: "user-maya",
    avatarUrl: null,
    createdAt: now,
    email: "maya@northwindlabs.io",
    locale: "en",
    name: "Maya Chen",
    status: "active",
  },
  {
    id: "user-diego",
    avatarUrl: null,
    createdAt: now,
    email: "diego@northwindlabs.io",
    locale: "en",
    name: "Diego Rivera",
    status: "active",
  },
  {
    id: "user-aisha",
    avatarUrl: null,
    createdAt: now,
    email: "aisha@northwindlabs.io",
    locale: "en",
    name: "Aisha Khan",
    status: "active",
  },
];

export const mockWorkspace: Workspace = {
  id: "workspace-northwind",
  accent: "teal",
  createdAt: now,
  logoUrl: null,
  name: "Northwind Labs",
  plan: "free",
  slug: "northwind-labs",
  updatedAt: now,
};

export const mockMembership: WorkspaceMember = {
  id: "member-maya",
  joinedAt: now,
  role: "owner",
  status: "active",
  user: mockUsers[0],
  workspaceId: mockWorkspace.id,
};

export const mockTeams: Team[] = [
  {
    id: "team-platform",
    createdAt: now,
    cycleCadence: {
      intervalWeeks: 2,
      startDay: "monday",
    },
    key: "PLT",
    name: "Platform",
    planningMode: "cycle",
    updatedAt: now,
    workspaceId: mockWorkspace.id,
  },
  {
    id: "team-design",
    createdAt: now,
    cycleCadence: {
      intervalWeeks: 2,
      startDay: "monday",
    },
    key: "DES",
    name: "Design",
    planningMode: "flow",
    updatedAt: now,
    workspaceId: mockWorkspace.id,
  },
];

export const mockWorkflow: Workflow = {
  id: "workflow-platform",
  createdAt: now,
  name: "Default engineering",
  rules: [],
  statuses: [
    {
      id: "status-backlog",
      category: "backlog",
      color: "gray",
      name: "Backlog",
      sortOrder: 0,
      wipLimit: null,
      workflowId: "workflow-platform",
    },
    {
      id: "status-progress",
      category: "started",
      color: "blue",
      name: "In Progress",
      sortOrder: 1,
      wipLimit: 4,
      workflowId: "workflow-platform",
    },
    {
      id: "status-review",
      category: "started",
      color: "amber",
      name: "In Review",
      sortOrder: 2,
      wipLimit: 3,
      workflowId: "workflow-platform",
    },
    {
      id: "status-done",
      category: "completed",
      color: "green",
      name: "Done",
      sortOrder: 3,
      wipLimit: null,
      workflowId: "workflow-platform",
    },
  ],
  teamId: "team-platform",
  updatedAt: now,
  version: 1,
};

export const mockLabels: Label[] = [
  {
    id: "label-feature",
    color: "blue",
    createdAt: now,
    description: "Product capability work",
    group: "type",
    name: "type:feature",
    teamId: "team-platform",
  },
  {
    id: "label-bug",
    color: "red",
    createdAt: now,
    description: "Defect or regression",
    group: "type",
    name: "type:bug",
    teamId: "team-platform",
  },
];

export const mockProjects: Project[] = [
  {
    id: "project-auth",
    createdAt: now,
    description: "Move auth onto the new workspace-aware foundation.",
    lead: mockUsers[0],
    name: "Auth Migration",
    progress: {
      completed: 3,
      percent: 43,
      total: 7,
    },
    startDate: "2026-07-06",
    status: "active",
    targetDate: "2026-08-21",
    teamId: "team-platform",
    updatedAt: now,
    workspaceId: mockWorkspace.id,
  },
];

export const mockMilestones: Milestone[] = [
  {
    id: "milestone-audit",
    createdAt: now,
    date: "2026-07-17",
    name: "Audit",
    projectId: "project-auth",
    status: "planned",
    updatedAt: now,
  },
  {
    id: "milestone-rollout",
    createdAt: now,
    date: "2026-08-21",
    name: "Rollout",
    projectId: "project-auth",
    status: "planned",
    updatedAt: now,
  },
];

export const mockCycles: Cycle[] = [
  {
    id: "cycle-4",
    createdAt: now,
    endDate: "2026-07-24",
    metrics: {
      completedCount: 4,
      estimateCompleted: 13,
      estimateTotal: 34,
      issueCount: 12,
    },
    name: "Cycle 4",
    number: 4,
    startDate: "2026-07-13",
    status: "active",
    teamId: "team-platform",
    updatedAt: now,
  },
];

export const mockIssues: Issue[] = [
  {
    id: "issue-plt-1",
    archivedAt: null,
    assignee: mockUsers[1],
    collaborators: [mockUsers[0]],
    completedAt: null,
    createdAt: now,
    createdBy: mockUsers[0],
    cycleId: "cycle-4",
    description: "Create the staging database and document access for the platform team.",
    dueDate: "2026-07-15",
    estimate: 3,
    identifier: "PLT-1",
    labels: [mockLabels[0]],
    milestoneId: "milestone-audit",
    number: 1,
    parentId: null,
    priority: "high",
    projectId: "project-auth",
    startedAt: null,
    statusId: "status-backlog",
    teamId: "team-platform",
    title: "Provision staging DB",
    updatedAt: now,
    workspaceId: mockWorkspace.id,
  },
  {
    id: "issue-plt-2",
    archivedAt: null,
    assignee: mockUsers[0],
    collaborators: [],
    completedAt: null,
    createdAt: now,
    createdBy: mockUsers[0],
    cycleId: "cycle-4",
    description: "Wire session checks into the workspace route shell.",
    dueDate: "2026-07-18",
    estimate: 5,
    identifier: "PLT-2",
    labels: [mockLabels[0], mockLabels[1]],
    milestoneId: "milestone-audit",
    number: 2,
    parentId: null,
    priority: "urgent",
    projectId: "project-auth",
    startedAt: now,
    statusId: "status-progress",
    teamId: "team-platform",
    title: "Add workspace route guard",
    updatedAt: now,
    workspaceId: mockWorkspace.id,
  },
];

export const mockLenses: Lens[] = [
  {
    id: "lens-my-active-bugs",
    createdAt: now,
    description: "High-signal bugs assigned to the current user.",
    filters: {
      assignee: "@me",
      label: "type:bug",
      status: ["In Progress", "In Review"],
    },
    grouping: ["priority"],
    isShared: true,
    name: "My active bugs",
    ownerId: mockUsers[0].id,
    sort: ["priority:desc", "due:asc"],
    teamId: "team-platform",
    updatedAt: now,
    viewType: "list",
    workspaceId: mockWorkspace.id,
  },
];

export const mockNotifications: Notification[] = [
  {
    id: "notification-mention",
    actor: mockUsers[2],
    createdAt: now,
    cycleId: null,
    issueId: "issue-plt-2",
    payload: {
      issueIdentifier: "PLT-2",
      message: "Aisha mentioned you in a comment.",
    },
    readAt: null,
    type: "mention",
    workspaceId: mockWorkspace.id,
  },
];

export const mockActivities: Activity[] = [
  {
    id: "activity-1",
    actor: mockUsers[0],
    createdAt: now,
    fromValue: null,
    issueId: "issue-plt-1",
    toValue: {
      identifier: "PLT-1",
    },
    type: "created",
  },
];

export const mockHealthSnapshot: TeamHealthSnapshot = {
  id: "health-platform",
  carryOverCount: 3,
  committedPoints: 34,
  completedPoints: 13,
  createdAt: now,
  cycleId: "cycle-4",
  snapshotDate: "2026-07-09",
  snapshotType: "on_demand",
  staleCount: 2,
  teamId: "team-platform",
  throughput: 8,
  wipImbalance: [
    {
      inProgressCount: 4,
      userId: "user-maya",
    },
  ],
};

export function getMockWorkspaceBySlug(slug: string) {
  return slug === mockWorkspace.slug ? mockWorkspace : null;
}

export function getMockWorkspaceContext(slug: string): WorkspaceContext | null {
  const workspace = getMockWorkspaceBySlug(slug) ?? {
    id: `workspace-${slug}`,
    accent: "blue",
    createdAt: now,
    logoUrl: null,
    name: slug,
    plan: "free",
    slug,
    updatedAt: now,
  };

  return {
    lenses: mockLenses,
    membership: mockMembership,
    teams: mockTeams,
    user: mockUsers[0],
    workspace,
  };
}

export function getMockIssueById(issueId: string) {
  const normalizedIssueId = issueId.toLowerCase();
  return (
    mockIssues.find((issue) => issue.id === issueId || issue.identifier.toLowerCase() === normalizedIssueId) ?? null
  );
}

export function getMockProjectById(projectId: string) {
  return (
    mockProjects.find(
      (project) => project.id === projectId || project.name.toLowerCase().replaceAll(" ", "-") === projectId,
    ) ?? null
  );
}

export function getMockCycleById(cycleId: string) {
  return mockCycles.find((cycle) => cycle.id === cycleId || String(cycle.number) === cycleId) ?? null;
}

export function getMockDashboardData() {
  return {
    activeCycle: mockCycles[0],
    assignedIssues: mockIssues.filter((issue) => issue.assignee?.id === mockUsers[0].id),
    dueSoonIssues: mockIssues,
    health: mockHealthSnapshot,
    mentions: mockNotifications,
  };
}
