# 6. UI Wireframe / Screen Specification

**Product:** Tempo  
**Document:** UI Wireframe / Screen Specification  
**Version:** 1.0  
**Status:** Draft for review  
**Owner:** Product / Design / Frontend  
**Last Updated:** 2026-07-09  
**Source:** `docs/PRD.md`, `docs/PRD-USER-FLOWS.md`, `docs/PRD-INFORMATION-ARCHITECTURE.md`,
`docs/API-SPECIFICATION.md`

This document defines the first structural screen pass before implementation. It is intentionally not a final visual
design. The goal is to lock the core page anatomy, primary components, required states, and interaction contracts.

## 6.1 Wireframe Principles

- Keep the workspace shell consistent: left sidebar, top context bar, main content area.
- Keep pages keyboard-friendly: every primary action should be reachable from the command palette or a direct shortcut.
- Prefer inline editing for routine changes. Use modals/sheets for creation, destructive actions, and multi-step setup.
- Use existing local shadcn/ui components where possible: `Sidebar`, `Breadcrumb`, `Button`, `Card`, `Table`, `Tabs`,
  `Dialog`, `Sheet`, `Command`, `Badge`, `Avatar`, `DropdownMenu`, `Select`, `Combobox`, `Field`, `Input`, `Textarea`,
  `Empty`, `Skeleton`, `Alert`, `Progress`, `ScrollArea`, and `Tooltip`.
- Use semantic theme tokens only. Wireframes do not define raw colors.
- Design for desktop first in this pass, with explicit mobile behavior per screen.
- Empty, loading, error, disabled, and permission-limited states are part of the screen contract.

## 6.2 Global App Shell

All authenticated workspace screens share this shell.

```txt
+--------------------------------------------------------------------------------+
| Top bar: Workspace / Breadcrumbs                 Search        Create  Bell  Me |
+----------------------------+---------------------------------------------------+
| Sidebar                    | Main content                                      |
|                            |                                                   |
| Workspace                  | Page header / toolbar                             |
| - Dashboard                |                                                   |
| - Inbox                    | Primary view                                      |
| - My Issues                |                                                   |
| - Roadmap                  | Secondary panels / sidebars as needed             |
|                            |                                                   |
| Teams                      |                                                   |
| - Platform                 |                                                   |
|   - Issues                 |                                                   |
|   - Projects               |                                                   |
|   - Cycles                 |                                                   |
|   - Views                  |                                                   |
|                            |                                                   |
| Views                      |                                                   |
| Settings                   |                                                   |
+----------------------------+---------------------------------------------------+
```

### Shared Shell Elements

| Area | Structure | Notes |
|---|---|---|
| Workspace switcher | dropdown in sidebar/top-left | Switches workspace; preserves equivalent route when possible. |
| Breadcrumbs | workspace -> section -> entity | Clickable; always visible on desktop. |
| Search trigger | command-style input button | Opens `Cmd/Ctrl+K` command palette. |
| Create button | primary button | Opens Create Issue modal by default; menu can expose project/team/cycle. |
| Notification bell | icon button with unread badge | Opens notification popover or inbox route. |
| Avatar menu | dropdown | Account, appearance, shortcuts, sign out. |
| Sidebar | collapsible navigation | Mobile becomes drawer/sheet. |

### Responsive Shell Rules

- Desktop: persistent sidebar, top bar visible.
- Tablet: collapsible sidebar, content keeps two-column layouts when space allows.
- Mobile: sidebar becomes drawer; top bar compresses to menu, title, create, notifications; secondary panels stack below.

## 6.3 Screen 1: Auth Page

### Route

- `/auth/login`
- `/auth/register`
- `/auth/sso/callback`

### Purpose

Let a new or returning user authenticate with email/password, Google, or GitHub and continue into workspace creation or
their last workspace.

### Primary Users

- Anonymous visitor
- Invited user accepting a workspace invite
- Existing user returning to Tempo

### Wireframe

```txt
+--------------------------------------------------------------------------------+
| Tempo                                                                          |
+--------------------------------------------------------------------------------+
|                                                                                |
|                          +--------------------------------+                    |
|                          | Welcome to Tempo               |                    |
|                          | Calm velocity for teams.       |                    |
|                          |                                |                    |
|                          | [ Continue with Google      ]  |                    |
|                          | [ Continue with GitHub      ]  |                    |
|                          | -------- or --------           |                    |
|                          | Email                          |                    |
|                          | [                            ]  |                    |
|                          | Password                       |                    |
|                          | [                            ]  |                    |
|                          | [ Sign in / Create account  ]  |                    |
|                          |                                |                    |
|                          | Forgot password?  Switch mode  |                    |
|                          +--------------------------------+                    |
|                                                                                |
+--------------------------------------------------------------------------------+
```

### Structure

| Region | Elements |
|---|---|
| Header | Tempo wordmark, optional minimal marketing link. |
| Auth panel | Title, SSO buttons, divider, email/password fields, submit button, mode switch. |
| Invite context | If invite token exists, show workspace name and invited email above the form. |
| Footer | Terms/privacy links. |

### Primary Actions

- Continue with Google.
- Continue with GitHub.
- Sign in with email/password.
- Register with email/password.
- Forgot password.
- Accept invite after authentication.

### Data and API

- `POST /auth/login`
- `POST /auth/signup`
- `POST /auth/oauth/:provider`
- `POST /invites/:token/accept`
- `GET /auth/session`

### Validation

- Email must be valid.
- Password required for email login.
- Register mode validates password policy.
- Invite mode must keep the invited email locked unless the user signs in to the matching account.

### States

| State | Behavior |
|---|---|
| Loading | Submit button disabled with spinner. |
| Invalid credentials | Inline field error plus non-blocking alert. |
| OAuth failure | Return to page with alert and retry action. |
| Existing session | Redirect to last workspace dashboard or onboarding. |
| Invite expired | Show expired invite error and contact-admin action. |

### Permissions

Anonymous only for login/register. Authenticated users redirect away unless completing account linking.

## 6.4 Screen 2: Workspace Onboarding

### Route

- `/onboarding/workspace` for users without a workspace, or
- `/[workspaceSlug]/onboarding` after workspace creation if implemented inside workspace scope.

### Purpose

Create the first workspace, apply a role-based starter template, create the first team, and get the user to their first
issue path quickly.

### Wireframe

```txt
+--------------------------------------------------------------------------------+
| Tempo                                                                          |
+--------------------------------------------------------------------------------+
|                                                                                |
|  Stepper: Workspace -> Role -> Planning -> Team -> Invite                       |
|                                                                                |
|  +-----------------------------+   +----------------------------------------+   |
|  | Setup summary               |   | Current step                           |   |
|  |                             |   |                                        |   |
|  | Workspace                   |   | Workspace name                         |   |
|  | Role                        |   | [ Northwind Labs                    ]  |   |
|  | Planning mode               |   | Slug                                   |   |
|  | Team                        |   | [ northwind-labs                   ]  |   |
|  |                             |   | Accent                                 |   |
|  | Progress indicator          |   | [ token swatches ]                     |   |
|  |                             |   |                                        |   |
|  |                             |   |                         [Continue]    |   |
|  +-----------------------------+   +----------------------------------------+   |
|                                                                                |
+--------------------------------------------------------------------------------+
```

### Step Structure

| Step | Fields | Result |
|---|---|---|
| Workspace | name, slug, accent, optional logo | Creates workspace and owner membership. |
| Role | Engineer, Designer, Product, Operations | Selects starter template. |
| Planning | Cycle or Flow, cadence if Cycle | Sets default team planning mode. |
| Team | name, key, workflow template | Creates first team, workflow, statuses. |
| Invite | email list, role, team assignment | Optional invites. |

### Primary Actions

- Create workspace.
- Select role template.
- Select planning mode.
- Create first team.
- Send invites or skip.
- Finish to dashboard.

### Data and API

- `POST /workspaces`
- `GET /workspaces/slug-availability`
- `POST /workspaces/:workspaceId/onboarding/apply-template`
- `POST /workspaces/:workspaceId/teams`
- `POST /workspaces/:workspaceId/invites`

### Validation

- Workspace slug is unique and not reserved.
- Team key is 2-6 uppercase alphanumeric characters and unique in workspace.
- Cycle cadence requires interval and start day.
- Guest invites require project scope; member invites can use team scope.

### States

| State | Behavior |
|---|---|
| First load | Empty form with slug generated from workspace name. |
| Slug taken | Inline error with suggested slug options. |
| Skip invite | Continue without creating invites. |
| Template apply failure | Workspace remains; retry template step. |
| Mobile | Single-column stepper; summary collapses into progress header. |

### Permissions

Authenticated user. Only owner/admin can re-run onboarding for an existing workspace.

## 6.5 Screen 3: Dashboard

### Route

- `/[workspaceSlug]/dashboard`

### Purpose

Give the user a personal "Today" view and a lightweight team health overview.

### Wireframe

```txt
+--------------------------------------------------------------------------------+
| Breadcrumb: Northwind Labs / Dashboard        [This week] [Create issue]       |
+----------------------------+---------------------------------------------------+
| Sidebar                    | Today                                             |
|                            | +------------------+ +-------------------------+ |
|                            | | Assigned to me   | | Due soon                | |
|                            | | issue rows       | | issue rows              | |
|                            | +------------------+ +-------------------------+ |
|                            |                                                   |
|                            | +----------------------------------------------+  |
|                            | | Active cycle                                  |  |
|                            | | progress, scope, carry-over                   |  |
|                            | +----------------------------------------------+  |
|                            |                                                   |
|                            | +------------------------+ +-------------------+ |
|                            | | Team Health            | | Mentions          | |
|                            | | load, WIP, stale       | | notification rows | |
|                            | +------------------------+ +-------------------+ |
+----------------------------+---------------------------------------------------+
```

### Structure

| Region | Elements |
|---|---|
| Header | Breadcrumb, date range, create issue button. |
| Assigned to me | Compact issue rows grouped by status. |
| Due soon | Due date list with overdue indicator. |
| Active cycle | Progress, estimate summary, link to cycle page. |
| Team Health | Cycle load, WIP imbalance, stale issue count, throughput trend. |
| Mentions | Recent mention notifications. |

### Primary Actions

- Create issue.
- Open issue detail.
- Change issue status inline.
- Open active cycle.
- Open mentions/inbox.

### Data and API

- `GET /workspaces/:workspaceId/issues?assigneeId=current`
- `GET /workspaces/:workspaceId/notifications`
- `GET /workspaces/:workspaceId/teams/:teamId/health`
- `GET /workspaces/:workspaceId/teams/:teamId/cycles?status=active`

### States

| State | Behavior |
|---|---|
| No assigned issues | Empty state with Create issue action. |
| No active cycle | If team is Cycle mode, show Start cycle prompt for leads; otherwise show Flow summary. |
| Health unavailable | Show neutral placeholder until snapshot exists. |
| Loading | Skeleton cards. |
| Guest | Hide Team Health and cross-team cards; show scoped project summary. |

### Permissions

Workspace member. Guest sees only scoped project/issue data.

## 6.6 Screen 4: Issue List

### Route

- `/[workspaceSlug]/issues`

### Purpose

Browse, filter, sort, group, and bulk-edit issues across a workspace or team.

### Wireframe

```txt
+--------------------------------------------------------------------------------+
| Northwind Labs / Issues       [Team: Platform] [View: List] [Save lens] [New]  |
+----------------------------+---------------------------------------------------+
| Sidebar                    | Filter bar                                        |
|                            | [Search] [Status] [Assignee] [Label] [Priority]  |
|                            |                                                   |
|                            | Bulk toolbar appears when selected               |
|                            | +------------------------------------------------+|
|                            | | checkbox | ID | Title | Status | Assignee | Due ||
|                            | |----------+----+-------+--------+----------+-----||
|                            | | [ ]      |PLT-1| ...  | Backlog| Diego    | Mon ||
|                            | | [ ]      |PLT-2| ...  | Review | Maya     | ... ||
|                            | +------------------------------------------------+|
|                            |                                                   |
|                            | Pagination / load more                           |
+----------------------------+---------------------------------------------------+
```

### Structure

| Region | Elements |
|---|---|
| Header | Breadcrumb, team selector, view switcher, save lens, create issue. |
| Filter bar | Search, status, assignee, labels, priority, project, cycle, due date. |
| View body | List, board, spreadsheet, or timeline view. |
| Bulk toolbar | Status, assignee, label, priority, project, cycle, archive. |
| Footer | Cursor pagination / load more. |

### View Modes

| Mode | Structure |
|---|---|
| List | Dense table rows; inline status, priority, assignee fields. |
| Board | Columns by workflow status; draggable issue cards; WIP indicators. |
| Spreadsheet | Table with editable cells and grouping. |
| Timeline | Issues with due dates across week/month/quarter. |

### Primary Actions

- Search and filter.
- Switch view.
- Save as lens.
- Create issue.
- Open issue detail.
- Inline edit status, assignee, priority, labels, cycle, project.
- Bulk edit selected issues.

### Data and API

- `GET /workspaces/:workspaceId/issues`
- `PATCH /workspaces/:workspaceId/issues/:issueId`
- `POST /workspaces/:workspaceId/issues/bulk`
- `POST /workspaces/:workspaceId/lenses`
- `POST /workspaces/:workspaceId/filters/preview`

### Validation

- Filters must map to valid fields/operators.
- Bulk actions require at least one selected issue and one patch field.
- Board transitions must be valid workflow transitions.
- Guest users cannot bulk edit.

### States

| State | Behavior |
|---|---|
| Empty no filters | Empty state with Create issue action. |
| Empty filtered | Empty state with Clear filters action. |
| Loading | Table/board skeleton. |
| Bulk selected | Sticky toolbar with selected count. |
| Optimistic edit failed | Revert row/card and show toast. |
| Mobile | Default to list cards; filters open in sheet; bulk toolbar bottom-sticky. |

### Permissions

Workspace member can view visible team issues. Team member can edit team issues. Guest sees scoped issues only and cannot
bulk edit.

## 6.7 Screen 5: Issue Detail

### Route

- `/[workspaceSlug]/issues/[issueId]`

### Purpose

Show the complete issue context and allow inline editing of metadata, comments, relations, sub-issues, and activity.

### Wireframe

```txt
+--------------------------------------------------------------------------------+
| Northwind Labs / Issues / PLT-142                    [Subscribe] [More]        |
+----------------------------+---------------------------------------------------+
| Sidebar                    | +-------------------------------+ +-------------+ |
|                            | | PLT-142 Provision staging DB  | | Metadata    | |
|                            | | [Status badge] [Priority]     | | Status      | |
|                            | |                               | | Assignee    | |
|                            | | Description editor            | | Labels      | |
|                            | | markdown body                 | | Project     | |
|                            | |                               | | Cycle       | |
|                            | | Attachments                   | | Due date    | |
|                            | |                               | | Estimate    | |
|                            | | Comments                      | | Relations   | |
|                            | | Activity log                  | | Sub-issues  | |
|                            | +-------------------------------+ +-------------+ |
+----------------------------+---------------------------------------------------+
```

### Structure

| Region | Elements |
|---|---|
| Header | Issue identifier, title, status, priority, subscribe, more menu. |
| Main column | Description editor/viewer, attachments, comments, activity. |
| Metadata panel | Status, assignee, collaborators, labels, project, cycle, milestone, due date, estimate. |
| Relation section | Blocks, blocked by, relates to, duplicate of. |
| Sub-issue section | Child issues with progress summary. |

### Primary Actions

- Edit title and description.
- Change status, priority, assignee, labels, project, cycle, milestone, due date, estimate.
- Comment and mention users.
- Add attachment.
- Add relation.
- Add sub-issue.
- Subscribe/unsubscribe.
- Archive/delete.

### Data and API

- `GET /workspaces/:workspaceId/issues/:issueId`
- `PATCH /workspaces/:workspaceId/issues/:issueId`
- `GET /workspaces/:workspaceId/issues/:issueId/comments`
- `POST /workspaces/:workspaceId/issues/:issueId/comments`
- `GET /workspaces/:workspaceId/issues/:issueId/activity`
- `POST /workspaces/:workspaceId/issues/:issueId/relations`
- `POST /workspaces/:workspaceId/issues/:issueId/subscribe`
- `POST /workspaces/:workspaceId/attachments/upload-url`

### Validation

- Description supports Markdown and issue references.
- Mentions must resolve to workspace-visible users.
- Relations cannot point to self.
- Parent issue cannot create a cycle in the issue hierarchy.
- Status transition must exist in workflow.

### States

| State | Behavior |
|---|---|
| Loading | Skeleton title, editor, metadata panel. |
| Archived | Read/write disabled except restore for authorized users. |
| Deleted | Show not found unless restore flow has permission. |
| Comment pending | Optimistic comment with pending marker. |
| Rule fired | Toast after status transition rule queues. |
| Mobile | Metadata panel becomes tabs or bottom sheet below title. |

### Permissions

Issue view rights required. Team members can edit. Guests can view/comment/edit only scoped project issues and cannot
see team-wide members/settings.

## 6.8 Screen 6: Create Issue Modal

### Trigger

- `C`
- Global Create button
- Empty-state Create issue action
- Project/cycle scoped New issue button

### Purpose

Create an issue quickly without leaving the current screen.

### Wireframe

```txt
+----------------------------------------------+
| Dialog: Create issue                         |
|----------------------------------------------|
| Team                [ Platform v ]           |
| Title               [ Provision staging DB ] |
|                                              |
| Description                                  |
| [ Markdown textarea                         ]|
|                                              |
| Metadata row                                 |
| [Status] [Priority] [Assignee] [Labels]      |
| [Project] [Cycle] [Due date] [Estimate]      |
|                                              |
| Inline token hint: @assignee #label !high    |
|                                              |
|                         [Cancel] [Create]    |
+----------------------------------------------+
```

### Structure

| Region | Elements |
|---|---|
| Dialog header | Title, optional scoped context like "Create issue in Auth Migration". |
| Team selector | Defaults to current team; hidden/locked for scoped guest. |
| Title field | Required, autofocus. |
| Description | Optional Markdown textarea. |
| Metadata controls | Status, priority, assignee, labels, project, cycle, due date, estimate. |
| Footer | Cancel, Create, Create another optional checkbox. |

### Primary Actions

- Type issue title.
- Add metadata via controls or inline tokens.
- Create issue.
- Create and open.
- Cancel.

### Data and API

- `POST /workspaces/:workspaceId/issues`
- `GET /workspaces/:workspaceId/teams`
- `GET /workspaces/:workspaceId/labels`
- `GET /workspaces/:workspaceId/projects`
- `GET /workspaces/:workspaceId/teams/:teamId/cycles`

### Validation

- Title is required.
- Team is required.
- Status defaults to backlog if not selected.
- Assignee/collaborators must be workspace members.
- Labels must belong to selected team or workspace defaults.
- Project/cycle/milestone must belong to selected team/workspace.

### States

| State | Behavior |
|---|---|
| Initial | Title focused; current team preselected. |
| Scoped project | Project locked and displayed as context. |
| Submitting | Disable create button, show spinner. |
| Success | Close modal, show toast with issue link; optionally open detail. |
| Failure | Keep entered values, show field errors. |
| Mobile | Use drawer instead of centered dialog if viewport is narrow. |

### Permissions

Team member can create in joined teams. Guest can create only inside scoped project if allowed.

## 6.9 Screen 7: Project List

### Route

- `/[workspaceSlug]/projects`

### Purpose

Browse projects across teams, evaluate status/progress, and create new projects.

### Wireframe

```txt
+--------------------------------------------------------------------------------+
| Northwind Labs / Projects       [Team] [Status] [View] [New project]           |
+----------------------------+---------------------------------------------------+
| Sidebar                    | +-------------------+ +-------------------+       |
|                            | | Auth Migration    | | Billing Cleanup   |       |
|                            | | Active            | | Planned           |       |
|                            | | Lead: Maya        | | Lead: Sven        |       |
|                            | | Progress [====]   | | Progress [--]     |       |
|                            | | Target: Aug 20    | | Target: Sep 12    |       |
|                            | +-------------------+ +-------------------+       |
|                            |                                                   |
|                            | Optional table mode                               |
+----------------------------+---------------------------------------------------+
```

### Structure

| Region | Elements |
|---|---|
| Header | Breadcrumb, team filter, status filter, view switcher, new project. |
| Summary strip | Counts by status: planned, active, paused, completed. |
| Project grid/table | Name, status, lead, progress, target date, team. |
| Empty state | Create first project. |

### Primary Actions

- Filter by team/status.
- Create project.
- Open project detail.
- Change project status inline if in table mode.

### Data and API

- `GET /workspaces/:workspaceId/projects`
- `POST /workspaces/:workspaceId/projects`
- `PATCH /workspaces/:workspaceId/projects/:projectId`

### Validation

- Project name required.
- Lead must be workspace member.
- Target date cannot be before start date.

### States

| State | Behavior |
|---|---|
| Empty | Empty state with New project action. |
| Filtered empty | Clear filters action. |
| Loading | Skeleton cards/table rows. |
| Guest | Show only scoped projects; hide New project. |
| Mobile | Cards become single-column list. |

### Permissions

Workspace/team members can create projects. Guests cannot create projects and only see scoped projects.

## 6.10 Screen 8: Project Detail

### Route

- `/[workspaceSlug]/projects/[projectId]`

### Purpose

Plan and track a project with milestones, issue scope, progress, and timeline.

### Wireframe

```txt
+--------------------------------------------------------------------------------+
| Northwind Labs / Projects / Auth Migration      [Share] [More] [New issue]     |
+----------------------------+---------------------------------------------------+
| Sidebar                    | Project header                                    |
|                            | Title, status, lead, dates, progress              |
|                            |                                                   |
|                            | Milestones                                        |
|                            | [Audit] ---- [Implement] ---- [Rollout]           |
|                            |                                                   |
|                            | Tabs: Issues | Board | Timeline | Activity        |
|                            | +-----------------------------------------------+ |
|                            | | Project issue list / board / timeline          | |
|                            | +-----------------------------------------------+ |
+----------------------------+---------------------------------------------------+
```

### Structure

| Region | Elements |
|---|---|
| Header | Project name, status, lead, dates, progress, share, more, new issue. |
| Milestone strip | Dated milestones with status. |
| View tabs | Issues, Board, Timeline, Activity. |
| Issue scope | Filtered issue list/board for the project. |
| Right summary optional | Estimate total, completion, overdue issues. |

### Primary Actions

- Edit project metadata.
- Add/edit/delete milestone.
- Add existing issue to project.
- Create issue in project.
- Switch project view.
- Share roadmap/read-only project timeline.

### Data and API

- `GET /workspaces/:workspaceId/projects/:projectId`
- `PATCH /workspaces/:workspaceId/projects/:projectId`
- `POST /workspaces/:workspaceId/projects/:projectId/milestones`
- `PATCH /workspaces/:workspaceId/projects/:projectId/milestones/:milestoneId`
- `GET /workspaces/:workspaceId/issues?projectId=...`
- `POST /workspaces/:workspaceId/roadmap/share-links`

### Validation

- Milestone name and date required.
- Milestone can warn if outside project date range.
- Project status must use allowed enum.
- Issues added to project must belong to accessible workspace teams.

### States

| State | Behavior |
|---|---|
| No milestones | Inline add milestone prompt. |
| No issues | Empty state with Create issue and Add from backlog actions. |
| Completed project | Mutations still allowed for admin/team members, but visual state is read-only leaning. |
| Guest | Read/comment/edit scoped issues only; hide project metadata mutation. |
| Mobile | Header actions collapse into more menu; milestones horizontal scroll. |

### Permissions

Team members can edit project content. Owner/admin/team lead can delete. Guests have scoped read/comment issue access.

## 6.11 Screen 9: Cycle Page

### Route

- `/[workspaceSlug]/cycles`
- `/[workspaceSlug]/cycles/[cycleId]`

### Purpose

Plan and manage sprint-style cycles, scope issues, monitor load, and handle carry-over.

### Overview Wireframe

```txt
+--------------------------------------------------------------------------------+
| Northwind Labs / Cycles            [Team: Platform] [Start cycle]              |
+----------------------------+---------------------------------------------------+
| Sidebar                    | Active cycle                                      |
|                            | +----------------------------------------------+  |
|                            | | Cycle 4   Jul 13 - Jul 24                     |  |
|                            | | Progress [==========------] 8/14 issues       |  |
|                            | | Scope | Load | Burndown | Carry-over          |  |
|                            | +----------------------------------------------+  |
|                            |                                                   |
|                            | Cycle history                                     |
|                            | [Cycle 3] [Cycle 2] [Cycle 1]                    |
+----------------------------+---------------------------------------------------+
```

### Detail Wireframe

```txt
+--------------------------------------------------------------------------------+
| Platform / Cycle 4                       [Add issues] [Close cycle] [More]     |
+----------------------------+---------------------------------------------------+
| Sidebar                    | +-------------------+ +-------------------------+ |
|                            | | Progress          | | Load by assignee        | |
|                            | | burndown chart    | | Maya 8, Diego 10       | |
|                            | +-------------------+ +-------------------------+ |
|                            |                                                   |
|                            | Tabs: Scope | Board | Burndown | Carry-over       |
|                            | +-----------------------------------------------+ |
|                            | | Scoped issue table / board                    | |
|                            | +-----------------------------------------------+ |
+----------------------------+---------------------------------------------------+
```

### Structure

| Region | Elements |
|---|---|
| Overview header | Team filter, start cycle. |
| Active cycle card | Dates, progress, estimate, link to detail. |
| History list | Completed/future cycles. |
| Detail metrics | Progress, burndown, load by assignee, carry-over. |
| Scope view | Issues in cycle with status and assignee. |

### Primary Actions

- Start cycle.
- Add issues from backlog.
- Remove issue from cycle.
- Reassign issue.
- Close cycle.
- Move carry-over to next cycle.

### Data and API

- `GET /workspaces/:workspaceId/teams/:teamId/cycles`
- `POST /workspaces/:workspaceId/teams/:teamId/cycles`
- `GET /workspaces/:workspaceId/teams/:teamId/cycles/:cycleId`
- `PATCH /workspaces/:workspaceId/teams/:teamId/cycles/:cycleId`
- `POST /workspaces/:workspaceId/teams/:teamId/cycles/:cycleId/issues`
- `DELETE /workspaces/:workspaceId/teams/:teamId/cycles/:cycleId/issues/:issueId`
- `GET /workspaces/:workspaceId/teams/:teamId/health`

### Validation

- Team must be in Cycle planning mode.
- One active cycle per team unless workspace config changes.
- End date must be after start date.
- Completed cycles cannot accept scope changes.

### States

| State | Behavior |
|---|---|
| No cycles | Empty state with Start first cycle action for leads/admins. |
| Team in Flow mode | Show Flow mode stream summary and link to team settings. |
| Active cycle exists | Start cycle disabled unless future cycle creation is supported. |
| Closing cycle | Confirmation dialog with carry-over options. |
| Guest | Hide cycle management; show no access or scoped issue references only. |
| Mobile | Metrics cards stack; issue scope uses compact list. |

### Permissions

Team members can view and adjust own issue metadata. Owner/admin/team lead can start/close cycles and manage scope.

## 6.12 Screen 10: Workspace Settings

### Route

- `/[workspaceSlug]/settings/general`
- `/[workspaceSlug]/settings/members`
- `/[workspaceSlug]/settings/teams`
- `/[workspaceSlug]/settings/labels`
- `/[workspaceSlug]/settings/integrations`
- `/[workspaceSlug]/settings/billing`
- `/[workspaceSlug]/settings/security`
- `/[workspaceSlug]/settings/audit-log`
- `/[workspaceSlug]/settings/export`

### Purpose

Centralize workspace administration: identity, members, teams, labels, integrations, billing, security, audit, export,
and destructive actions.

### Wireframe

```txt
+--------------------------------------------------------------------------------+
| Northwind Labs / Settings / Members                                            |
+----------------------------+---------------------------------------------------+
| Sidebar                    | Settings nav       | Section content              |
|                            |                    |                              |
|                            | General            | Members                      |
|                            | Members            | [Invite members]             |
|                            | Teams              |                              |
|                            | Labels             | [Search members] [Role]      |
|                            | Integrations       | +--------------------------+ |
|                            | Billing            | | User | Role | Status | ...| |
|                            | Security           | | Maya | Owner| Active | ...| |
|                            | Audit Log          | | ...                      | |
|                            | Export             | +--------------------------+ |
|                            |                    |                              |
+----------------------------+---------------------------------------------------+
```

### Section Structure

| Section | Main Elements | Primary Actions |
|---|---|---|
| General | name, slug, logo, accent, workspace deletion | Save branding, delete workspace. |
| Members | members table, invite sheet, role/status filters | Invite, resend, revoke, change role, suspend/remove. |
| Teams | teams table, create/edit team | Create team, edit key/mode, delete team. |
| Labels | workspace default labels | Create/edit/delete labels. |
| Integrations | GitHub, Slack, Figma, iCal, webhooks cards | Connect, configure, disable, test webhook. |
| Billing | plan, seats, invoices, portal link | Upgrade, change seats, open billing portal. |
| Security | SSO providers, MFA policy, sessions | Configure SSO, enforce security settings. |
| Audit Log | searchable immutable event table | Filter, export audit slice if allowed. |
| Export | export status and request form | Request JSON + Markdown export, download ready export. |

### Data and API

- `GET /workspaces/:workspaceId`
- `PATCH /workspaces/:workspaceId`
- `DELETE /workspaces/:workspaceId`
- `GET /workspaces/:workspaceId/members`
- `POST /workspaces/:workspaceId/invites`
- `PATCH /workspaces/:workspaceId/members/:memberId`
- `GET /workspaces/:workspaceId/teams`
- `POST /workspaces/:workspaceId/teams`
- `GET /workspaces/:workspaceId/integrations`
- `POST /workspaces/:workspaceId/integrations`
- `GET /workspaces/:workspaceId/billing`
- `GET /workspaces/:workspaceId/sso`
- `PUT /workspaces/:workspaceId/sso`
- `GET /workspaces/:workspaceId/audit-log`
- `POST /workspaces/:workspaceId/export`

### Validation

- Slug unique and valid.
- Cannot remove or demote the last owner.
- Guest invite requires project scope.
- Team key unique in workspace.
- Integration config must satisfy provider schema.
- Delete workspace requires confirmation name.

### States

| State | Behavior |
|---|---|
| Member user | Show limited General/profile-related workspace info; hide admin sections. |
| Admin user | Show all sections except owner-only destructive ownership actions. |
| Owner user | Full access. |
| Pending invites | Members table includes invited rows and resend/revoke actions. |
| Integration disconnected | Card shows Connect action. |
| Export queued | Export section shows status, disables duplicate request if rate-limited. |
| Mobile | Settings nav becomes select or sheet; section content full-width. |

### Permissions

Owner/admin for most settings. Owner only for workspace deletion and ownership transfer. Members do not see billing,
security, audit log, export, or role management. Guests cannot access workspace settings.

## 6.13 Cross-Screen Components

| Component | Used In | Notes |
|---|---|---|
| Issue row/card | Dashboard, Issue List, Project Detail, Cycle Page | Must support compact metadata and inline status. |
| Filter bar | Issue List, Project List, Lenses, Cycle scope | URL-backed filters. |
| Create Issue modal | Global | Context-aware defaults from current screen. |
| Metadata field picker | Issue Detail, Create Issue modal, Issue List inline edit | Reusable field editor pattern. |
| Members picker | Assignee, collaborators, invites | Filters suspended users. |
| Status picker | Issue metadata and board transitions | Driven by team workflow. |
| Empty state | All list surfaces | Uses clear primary next action. |
| Loading skeleton | All data surfaces | Matches final layout dimensions. |
| Confirmation dialog | destructive actions | Required for delete workspace/team/project/comment. |

## 6.14 Implementation Order Recommendation

1. Auth page and workspace onboarding.
2. Global app shell with sidebar/top bar.
3. Dashboard with static data boundaries.
4. Issue list and Create Issue modal.
5. Issue detail.
6. Project list and project detail.
7. Cycle overview/detail.
8. Workspace settings.

This order supports the canonical first-run journey: signup -> workspace -> team -> first issue -> issue lifecycle.

