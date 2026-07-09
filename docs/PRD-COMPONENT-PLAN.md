# 7. Component Plan

**Product:** Tempo  
**Document:** Component Plan  
**Version:** 1.0  
**Status:** Draft for review  
**Owner:** Frontend / Design System  
**Last Updated:** 2026-07-09  
**Source:** `docs/PRD.md`, `docs/PRD-USER-FLOWS.md`, `docs/PRD-INFORMATION-ARCHITECTURE.md`,
`docs/PRD-UI-WIREFRAMES.md`, `docs/API-SPECIFICATION.md`

This plan breaks the PRD screens into reusable React components before implementation. It follows the repository rule:
keep feature components co-located with the route that owns them until they are reused by another feature.

## 7.1 Component Architecture Rules

- `page.tsx` stays small and server-rendered by default. It loads data, checks permissions, and composes screen sections.
- Interactive controls move into focused Client Components.
- Route-owned components live in the route's `_components/` directory.
- Shared app components live in `src/components/` only after reuse is real across multiple routes.
- Local shadcn/ui components in `src/components/ui/` are composed, not modified.
- Forms use the local form primitives (`Field`, `FieldGroup`, inputs, selects, comboboxes).
- Tables use the local table primitives plus a feature-specific column definition.
- Dialogs, sheets, drawers, and command menus must include accessible titles.
- Empty, loading, error, disabled, and permission-limited states are components, not afterthoughts.

## 7.2 Proposed Folder Boundaries

```txt
src/app/(main)/auth/_components/
  auth-card.tsx
  auth-form.tsx
  oauth-buttons.tsx
  invite-context-banner.tsx

src/app/(main)/[workspaceSlug]/_components/
  workspace-shell.tsx
  workspace-sidebar.tsx
  workspace-topbar.tsx
  command-menu.tsx
  create-menu.tsx
  notification-bell.tsx
  workspace-switcher.tsx

src/app/(main)/[workspaceSlug]/dashboard/_components/
  dashboard-overview.tsx
  assigned-issues-card.tsx
  due-soon-card.tsx
  active-cycle-card.tsx
  team-health-card.tsx
  mentions-card.tsx

src/app/(main)/[workspaceSlug]/issues/_components/
  issue-list-screen.tsx
  issue-toolbar.tsx
  issue-filter-bar.tsx
  issue-view-switcher.tsx
  issue-list.tsx
  issue-row.tsx
  issue-board.tsx
  issue-board-column.tsx
  issue-card.tsx
  issue-bulk-toolbar.tsx
  issue-create-modal.tsx

src/app/(main)/[workspaceSlug]/issues/[issueId]/_components/
  issue-detail-screen.tsx
  issue-header.tsx
  issue-description-editor.tsx
  issue-metadata-panel.tsx
  issue-comment-thread.tsx
  issue-comment-composer.tsx
  issue-activity-log.tsx
  issue-relations-section.tsx
  issue-subissues-section.tsx
  issue-attachments-section.tsx

src/app/(main)/[workspaceSlug]/projects/_components/
  project-list-screen.tsx
  project-toolbar.tsx
  project-card.tsx
  project-table.tsx
  project-create-modal.tsx

src/app/(main)/[workspaceSlug]/projects/[projectId]/_components/
  project-detail-screen.tsx
  project-header.tsx
  milestone-strip.tsx
  project-issue-scope.tsx
  project-view-tabs.tsx
  milestone-editor.tsx

src/app/(main)/[workspaceSlug]/cycles/_components/
  cycles-screen.tsx
  cycle-overview-card.tsx
  cycle-history-list.tsx
  cycle-create-modal.tsx

src/app/(main)/[workspaceSlug]/cycles/[cycleId]/_components/
  cycle-detail-screen.tsx
  cycle-progress-card.tsx
  cycle-load-card.tsx
  cycle-burndown-card.tsx
  cycle-scope-table.tsx
  cycle-close-dialog.tsx

src/app/(main)/[workspaceSlug]/settings/_components/
  settings-shell.tsx
  settings-nav.tsx
  settings-section-header.tsx
  destructive-action-card.tsx
  members-table.tsx
  invite-members-sheet.tsx
  teams-settings-table.tsx
  integrations-grid.tsx
  billing-summary-card.tsx
  sso-settings-form.tsx
  audit-log-table.tsx
  export-data-card.tsx

src/components/tempo/
  status-badge.tsx
  priority-badge.tsx
  issue-identifier.tsx
  assignee-picker.tsx
  user-avatar-stack.tsx
  label-picker.tsx
  project-selector.tsx
  cycle-selector.tsx
  team-selector.tsx
  date-field.tsx
  estimate-field.tsx
  filter-chip.tsx
  empty-state.tsx
  permission-gate.tsx
```

## 7.3 Shared Domain Components

These are reusable because the PRD repeats them across issue list, issue detail, dashboard, project, cycle, and settings
screens.

| Component | Purpose | Used In | Base UI primitives |
|---|---|---|---|
| `StatusBadge` | Display workflow status with category semantics. | Issue row/card/detail, board, cycle scope. | `Badge`, `Tooltip` |
| `PriorityBadge` | Display priority: urgent/high/medium/low/none. | Issue surfaces, filters. | `Badge` |
| `IssueIdentifier` | Render human issue ID like `PLT-142`. | Issue rows, cards, detail header, mentions. | link/text |
| `AssigneePicker` | Select or clear primary assignee. | Create issue, detail, list inline edit, bulk edit. | `Combobox`, `Avatar`, `Popover` |
| `UserAvatarStack` | Show assignee/collaborators compactly. | Issue row/card, project/cycle summaries. | `Avatar`, `Tooltip` |
| `LabelPicker` | Add/remove labels. | Create issue, detail, filters, bulk edit. | `Combobox`, `Badge` |
| `ProjectSelector` | Attach issue to project. | Create issue, detail, list inline edit, cycle scope. | `Combobox` |
| `CycleSelector` | Attach issue to cycle. | Create issue, detail, list inline edit, project scope. | `Select`/`Combobox` |
| `TeamSelector` | Switch team context. | Issue list, projects, cycles, settings. | `Select`/`Combobox` |
| `DateField` | Edit due/start/target dates. | Issues, projects, milestones, cycles. | `Popover`, `Calendar`, `Input` |
| `EstimateField` | Edit issue estimate. | Issue detail, create modal, cycle scope. | `Input`, `Field` |
| `FilterChip` | Represent active filters. | Issue list, project list, lenses. | `Badge`, `Button` |
| `EmptyState` | Consistent empty surface with action. | All list/detail child areas. | `Empty`, `Button` |
| `PermissionGate` | Hide/disable UI by role. | Settings, cycle actions, bulk edit, guest views. | render helper |

## 7.4 Screen Component Breakdown

### 7.4.1 Auth Page

| Component | Responsibility | Server/Client | Notes |
|---|---|---|---|
| `AuthPage` | Loads invite token context and composes auth screen. | Server | Route page. |
| `AuthCard` | Panel frame, title, mode switch. | Server | Uses full `Card` composition. |
| `AuthForm` | Email/password login/register form. | Client | Handles validation and submit state. |
| `OAuthButtons` | Google/GitHub auth actions. | Client | Buttons with provider icons. |
| `InviteContextBanner` | Shows invited workspace/email. | Server | Uses `Alert` if token state is invalid. |

### 7.4.2 Workspace Onboarding

| Component | Responsibility | Server/Client | Notes |
|---|---|---|---|
| `WorkspaceOnboardingPage` | Composes setup flow and existing state. | Server | Redirect if onboarding complete. |
| `OnboardingStepper` | Step navigation and progress. | Client | Locks future steps until valid. |
| `WorkspaceCreateStep` | Workspace name, slug, accent, logo. | Client | Calls slug availability. |
| `RoleTemplateStep` | Role selection. | Client | Use `ToggleGroup`. |
| `PlanningModeStep` | Cycle/Flow selection and cadence. | Client | Use `ToggleGroup`, `Select`. |
| `FirstTeamStep` | Team name/key/workflow template. | Client | Live key preview. |
| `InviteMembersStep` | Email list and role/team assignment. | Client | Can skip. |
| `OnboardingSummary` | Read-only setup summary. | Server/Client | Collapses on mobile. |

### 7.4.3 Dashboard

| Component | Responsibility | Server/Client | Notes |
|---|---|---|---|
| `DashboardPage` | Fetches dashboard data and composes cards. | Server | Uses current user and primary team. |
| `DashboardOverview` | Responsive grid layout. | Server | No business logic. |
| `AssignedIssuesCard` | Assigned issue rows. | Server + client row actions | Reuses `IssueRowCompact`. |
| `DueSoonCard` | Due/overdue issues. | Server | Date sorting. |
| `ActiveCycleCard` | Active cycle progress. | Server | Links to cycle detail. |
| `TeamHealthCard` | Deterministic metrics. | Server | Uses chart/progress primitives. |
| `MentionsCard` | Recent mention notifications. | Server | Links to inbox/issue. |

### 7.4.4 Issue List

| Component | Responsibility | Server/Client | Notes |
|---|---|---|---|
| `IssueListPage` | Parses URL filters, fetches issues. | Server | Canonical URL is source of truth. |
| `IssueListScreen` | Page layout composition. | Server | Header + toolbar + view body. |
| `IssueToolbar` | Team selector, view switcher, save lens, new issue. | Client | URL updates. |
| `IssueFilterBar` | Search and filter controls. | Client | Debounced query updates. |
| `IssueViewSwitcher` | List/board/spreadsheet/timeline. | Client | `ToggleGroup`. |
| `IssueList` | Table wrapper. | Client | Selection state for bulk toolbar. |
| `IssueRow` | Dense issue row. | Client | Inline edit fields. |
| `IssueBoard` | Board layout by workflow status. | Client | Later uses drag/drop. |
| `IssueBoardColumn` | Status column and WIP count. | Client | Uses `StatusBadge`. |
| `IssueCard` | Board card. | Client | Compact metadata. |
| `IssueBulkToolbar` | Multi-select actions. | Client | Hidden for guests. |
| `SaveLensDialog` | Save filters as lens. | Client | Dialog title required. |

### 7.4.5 Issue Detail

| Component | Responsibility | Server/Client | Notes |
|---|---|---|---|
| `IssueDetailPage` | Fetches issue, comments, activity. | Server | Checks visibility. |
| `IssueDetailScreen` | Split layout. | Server | Main column + metadata panel. |
| `IssueHeader` | ID, title, status, priority, actions. | Client | Title inline edit. |
| `IssueDescriptionEditor` | Markdown view/edit. | Client | Attachments and references. |
| `IssueMetadataPanel` | Editable fields. | Client | Composes pickers. |
| `IssueCommentThread` | Threaded comments. | Server/Client | Uses message/attachment primitives where useful. |
| `IssueCommentComposer` | Markdown comment entry. | Client | Mentions and submit state. |
| `IssueActivityLog` | Immutable changes. | Server | Collapsible groups. |
| `IssueRelationsSection` | Blocks/blocked/duplicate relations. | Client | Add/remove relation. |
| `IssueSubissuesSection` | Child issues and roll-up progress. | Client | Create sub-issue action. |
| `IssueAttachmentsSection` | File list and upload actions. | Client | Signed upload flow. |

### 7.4.6 Create Issue Modal

| Component | Responsibility | Server/Client | Notes |
|---|---|---|---|
| `IssueCreateModal` | Dialog/drawer wrapper and form state. | Client | Global and scoped usage. |
| `IssueCreateForm` | Fields and validation. | Client | Uses `FieldGroup`. |
| `IssueTokenInput` | Parse `@`, `#`, `!`, project/cycle tokens. | Client | Can start simple; enhance later. |
| `IssueMetadataFields` | Status, priority, assignee, labels, project, cycle, due, estimate. | Client | Shared with detail where practical. |
| `CreateAnotherToggle` | Optional keep-open behavior. | Client | `Checkbox`. |

### 7.4.7 Project List

| Component | Responsibility | Server/Client | Notes |
|---|---|---|---|
| `ProjectListPage` | Fetches projects with filters. | Server | Team/status query params. |
| `ProjectListScreen` | Header, filters, grid/table. | Server | |
| `ProjectToolbar` | Team/status filters and new project. | Client | |
| `ProjectCard` | Project summary card. | Server | Uses progress and lead avatar. |
| `ProjectTable` | Dense project table option. | Client | Inline status edit. |
| `ProjectCreateModal` | Create project form. | Client | Name, team, lead, dates. |
| `ProjectStatusBadge` | Display project status. | Server | May remain project-local until reused. |

### 7.4.8 Project Detail

| Component | Responsibility | Server/Client | Notes |
|---|---|---|---|
| `ProjectDetailPage` | Fetches project, milestones, issues. | Server | |
| `ProjectDetailScreen` | Header + milestones + tabs. | Server | |
| `ProjectHeader` | Title, status, lead, dates, progress, actions. | Client | Inline metadata edits. |
| `MilestoneStrip` | Timeline strip of milestones. | Server/Client | Horizontal scroll on mobile. |
| `MilestoneEditor` | Create/edit milestone. | Client | Dialog or inline popover. |
| `ProjectViewTabs` | Issues/Board/Timeline/Activity tabs. | Client | `Tabs`. |
| `ProjectIssueScope` | Project-filtered issue view. | Client | Reuses issue list/card components. |
| `ProjectShareDialog` | Create read-only roadmap link. | Client | |

### 7.4.9 Cycle Page

| Component | Responsibility | Server/Client | Notes |
|---|---|---|---|
| `CyclesPage` | Fetches cycles for selected team. | Server | Overview route. |
| `CyclesScreen` | Active cycle + history layout. | Server | |
| `CycleOverviewCard` | Active cycle summary. | Server | Progress and dates. |
| `CycleHistoryList` | Completed/future cycles. | Server | |
| `CycleCreateModal` | Start new cycle form. | Client | Dates and status. |
| `CycleDetailPage` | Fetches cycle dashboard. | Server | Detail route. |
| `CycleDetailScreen` | Metrics + tabs + scope. | Server | |
| `CycleProgressCard` | Completion metrics. | Server | `Progress`. |
| `CycleLoadCard` | Load by assignee. | Server | Avatar + progress rows. |
| `CycleBurndownCard` | Burndown chart. | Client | `Chart`. |
| `CycleScopeTable` | Issues in scope. | Client | Reuses `IssueRow`. |
| `CycleCloseDialog` | Close cycle and carry-over choices. | Client | `AlertDialog`. |

### 7.4.10 Workspace Settings

| Component | Responsibility | Server/Client | Notes |
|---|---|---|---|
| `SettingsLayout` | Secondary settings shell. | Server | Nav + outlet. |
| `SettingsNav` | Settings section links. | Client | Select/sheet on mobile. |
| `SettingsSectionHeader` | Shared section title/actions. | Server | |
| `WorkspaceGeneralForm` | Name, slug, logo, accent. | Client | `FieldGroup`. |
| `DestructiveActionCard` | Confirm delete/restore actions. | Client | `AlertDialog`. |
| `MembersTable` | Members and invites. | Client | Role/status actions. |
| `InviteMembersSheet` | Invite form. | Client | `Sheet` with title. |
| `TeamsSettingsTable` | Team admin list. | Client | Create/edit/delete. |
| `WorkspaceLabelsManager` | Workspace default labels. | Client | Label CRUD. |
| `IntegrationsGrid` | Integration cards. | Server/Client | Connect/configure buttons. |
| `IntegrationConfigSheet` | Provider-specific settings. | Client | |
| `BillingSummaryCard` | Plan, seats, billing status. | Server | |
| `SsoSettingsForm` | Google/GitHub SSO config. | Client | |
| `AuditLogTable` | Immutable event list. | Server/Client filters | |
| `ExportDataCard` | Queue/download export. | Client | |

## 7.5 Shared Shell Components

| Component | Responsibility | Client? | Notes |
|---|---|---|---|
| `WorkspaceShell` | App layout frame for workspace routes. | Server | Loads workspace/membership. |
| `WorkspaceSidebar` | Data-driven sidebar groups. | Client | Collapsible; mobile sheet. |
| `WorkspaceTopbar` | Breadcrumb, command trigger, create, notifications, avatar. | Client | |
| `WorkspaceSwitcher` | Switch active workspace. | Client | Preserves route intent where possible. |
| `CommandMenu` | Global command palette. | Client | Uses `Command` inside `Dialog`. |
| `CreateMenu` | Global create action menu. | Client | Defaults to issue. |
| `NotificationBell` | Unread badge and quick access. | Client | Links to inbox. |
| `BreadcrumbTrail` | Current route breadcrumb. | Server | Can be passed route metadata. |
| `KeyboardShortcutOverlay` | `?` shortcut reference. | Client | Dialog. |

## 7.6 Picker and Field Component Contracts

These components should be controlled so they work in forms, inline edits, and bulk actions.

```ts
type StatusBadgeProps = {
  status: { id: string; name: string; category: "backlog" | "started" | "completed" | "canceled" };
  compact?: boolean;
};

type PriorityBadgeProps = {
  priority: "urgent" | "high" | "medium" | "low" | "none";
  compact?: boolean;
};

type AssigneePickerProps = {
  value: string | null;
  users: User[];
  disabled?: boolean;
  onChange: (userId: string | null) => void;
};

type ProjectSelectorProps = {
  value: string | null;
  projects: Project[];
  disabled?: boolean;
  onChange: (projectId: string | null) => void;
};

type CycleSelectorProps = {
  value: string | null;
  cycles: Cycle[];
  disabled?: boolean;
  onChange: (cycleId: string | null) => void;
};

type TeamSelectorProps = {
  value: string;
  teams: Team[];
  disabled?: boolean;
  onChange: (teamId: string) => void;
};
```

## 7.7 Data Ownership and Fetching

| Data | Owner | Passed To |
|---|---|---|
| Current user, workspace, membership | `WorkspaceShell` | sidebar, topbar, permission gates |
| Sidebar teams/lenses/counts | `WorkspaceSidebar` loader | sidebar items |
| Issue list data | `IssueListPage` | issue list/board/table |
| Issue detail data | `IssueDetailPage` | detail sections |
| Project data | project route pages | project cards/detail/scope |
| Cycle dashboard data | cycle route pages | metric cards/scope table |
| Settings data | settings pages | section forms/tables |
| Picker options | route page or field-level loader | selectors/pickers |

Mutations should return updated entities matching `docs/API-SPECIFICATION.md` DTOs, then update the local optimistic UI.

## 7.8 State Components

| Component | Purpose | Used In |
|---|---|---|
| `IssueListSkeleton` | Loading rows/cards before issues load. | Issue list, project scope, cycle scope. |
| `IssueDetailSkeleton` | Loading issue detail layout. | Issue detail. |
| `DashboardSkeleton` | Loading dashboard grid. | Dashboard. |
| `SettingsSectionSkeleton` | Loading settings section. | Settings. |
| `ScreenErrorState` | Recoverable page-level error. | All screens. |
| `PermissionDeniedState` | Clear no-access screen. | Guest/admin-limited routes. |
| `FilteredEmptyState` | No rows after filters. | Issue/project tables. |
| `FirstRunEmptyState` | No data yet with creation CTA. | Dashboard/issues/projects/cycles. |

## 7.9 Permission-Aware UI Rules

| Role/Scope | Components affected | Behavior |
|---|---|---|
| Owner | settings, billing, deletion | Full access, including workspace deletion. |
| Admin | settings, members, integrations, billing | No owner transfer/deletion unless owner. |
| Team lead | workflow, labels, cycles | Can manage team workflow, labels, cycles. |
| Member | issues, projects, comments | Can create/edit team issues/projects. |
| Guest | scoped project/issues | Hide team lists, settings, bulk edit, health, broad search results. |

Use `PermissionGate` to hide unavailable actions when the user should not know about the capability, and disabled controls
with a tooltip when the capability is visible but blocked by state.

## 7.10 Reuse Promotion Rules

Start route-local, then promote to `src/components/tempo/` when one of these is true:

- The component is used by at least two unrelated route groups.
- The component owns a domain interaction used in multiple contexts, such as assignee, status, project, cycle, or label
  selection.
- The component is a state or shell pattern repeated across pages.

Do not prematurely promote project-only, cycle-only, or settings-only pieces.

## 7.11 Initial Build Order

1. Shared DTO types and lightweight mock data adapters.
2. Workspace shell: `WorkspaceShell`, `WorkspaceSidebar`, `WorkspaceTopbar`, `CommandMenu`.
3. Shared domain atoms: `StatusBadge`, `PriorityBadge`, `IssueIdentifier`, `UserAvatarStack`.
4. Shared pickers: `AssigneePicker`, `LabelPicker`, `TeamSelector`, `ProjectSelector`, `CycleSelector`.
5. Auth and onboarding components.
6. Dashboard cards.
7. Issue list, issue row/card, and create modal.
8. Issue detail sections.
9. Project list/detail.
10. Cycle overview/detail.
11. Workspace settings sections.
