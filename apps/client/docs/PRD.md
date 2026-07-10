# Product Requirements Document (PRD)

**Product Name:** Tempo
**Document Version:** 1.0
**Status:** Draft for review
**Owner:** Product
**Last Updated:** 2026-07-09

> Tempo is a fast, opinionated project-planning and issue-tracking platform for modern product teams. It draws general inspiration from the category that Linear defined — speed, keyboard-first interaction, calm design, and developer-focused workflows — but is an original product with its own identity, positioning, and feature set.
>
> **AI constraint:** This MVP contains **no AI features**. Anything AI-adjacent is explicitly listed under [§12 Future Enhancements / TODO Scope](#12-future-enhancements--todo-scope) and is out of scope for the core build.

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [Goals and Objectives](#2-goals-and-objectives)
3. [Target Audience](#3-target-audience)
4. [Core Features](#4-core-features)
5. [Unique Differentiators](#5-unique-differentiators)
6. [User Flows](#6-user-flows)
7. [Functional Requirements](#7-functional-requirements)
8. [Non-Functional Requirements](#8-non-functional-requirements)
9. [Data Models](#9-data-models)
10. [Permissions and Roles](#10-permissions-and-roles)
11. [MVP Scope](#11-mvp-scope)
12. [Future Enhancements / TODO Scope](#12-future-enhancements--todo-scope)
13. [UI/UX Requirements](#13-uiux-requirements)
14. [Technical Considerations](#14-technical-considerations)
15. [Success Metrics](#15-success-metrics)
16. [Risks and Constraints](#16-risks-and-constraints)
17. [Acceptance Criteria](#17-acceptance-criteria)

---

## 1. Product Overview

### 1.1 Purpose

Tempo is a project-management and issue-tracking application that helps small-to-mid-sized product teams plan work, ship software, and stay aligned without the friction of heavyweight enterprise tooling. It unifies **issue tracking, project planning, sprint-style cycles, roadmaps, and team collaboration** behind a single fast, keyboard-first interface.

The product is built around a core thesis: **planning tools should feel as fast as the IDE developers already live in.** Every interaction — creating an issue, changing status, assigning work, jumping between projects — is designed to complete in under a second, usually without touching the mouse.

### 1.2 The Problem

Existing tools in the issue-tracking and project-planning category fall into two camps:

1. **Heavyweight suites** (Jira, Azure DevOps, Asana at scale) are powerful but slow, configurable to the point of paralysis, and resented by the engineers who have to use them daily.
2. **Lightweight to-do apps** (Trello, basic Notion boards) are pleasant but collapse the moment a team tries to do real roadmap planning, capacity planning, or cross-team coordination.

Teams are forced to choose between power and pleasure. Tempo targets the gap in the middle: a tool that is genuinely fast and calm to use, yet capable of real project planning, cycle-based execution, and multi-team coordination.

### 1.3 Target Users

- **Software teams at startups and scale-ups** (5–200 people) who ship continuously.
- **Cross-functional product squads** mixing engineering, product, and design.
- **Operations and platform teams** who run internal initiatives on repeating cycles.

A more detailed breakdown is in [§3 Target Audience](#3-target-audience).

### 1.4 How Tempo Differs from Linear

Tempo is inspired by Linear's quality bar but is not a clone. Key differences:

| Dimension | Linear | Tempo |
|---|---|---|
| Primary wedge | Engineering-only issue tracking | **Cross-functional** planning (eng + product + ops + design in one workspace) |
| Planning model | Cycles tied to projects | **Dual planning modes**: Cycles *and* a lightweight, calendar-free "Flow" mode for teams that don't want rigid sprints |
| Customization | Opinionated, limited workflow config | **Visual custom workflow builder** with user-defined states, transitions, and automation hooks (non-AI rules) |
| Team insight | Minimal | Built-in **Team Health** signals (cycle load, carry-over, WIP imbalance, stale-issue drift) |
| Views | List, board, timeline | List, board, timeline, **groupable spreadsheet view**, and saved filter "lenses" shareable across the team |
| Onboarding | Assumes engineering literacy | **Guided onboarding** with role-based starter templates (eng, design, ops, product) so non-engineers aren't lost |
| Positioning | Developer-first, narrow | **Calm, fast, and inclusive** — fast for developers, approachable for everyone else |

Tempo's identity is **"calm velocity"**: the speed of a developer tool, accessible to the whole company.

---

## 2. Goals and Objectives

### 2.1 Business Goals

- **BG-1** Launch a publicly available MVP within the target timeline (see [§11 MVP Scope](#11-mvp-scope)).
- **BG-2** Achieve product-led growth: the majority of new workspaces created via self-serve signup, not sales-led onboarding.
- **BG-3** Reach a healthy free-to-paid conversion by delivering enough value in free tiers to drive organic invites.
- **BG-4** Establish a defensible brand identity ("calm velocity") distinct from incumbents.

### 2.2 User Goals

- **UG-1** Capture, organize, and track work without context-switching or tool fatigue.
- **UG-2** Plan sprints/cycles and roadmaps with confidence, knowing team capacity at a glance.
- **UG-3** Find any issue, project, or document in under two seconds via search and saved filters.
- **UG-4** Keep the whole squad aligned — engineers, designers, PMs, and ops — in one shared workspace.
- **UG-5** Operate the tool at the speed of thought, primarily via keyboard.

### 2.3 Product Success Criteria

- **SC-1** Core interactions (issue create, status change, assign, search) complete in **< 200 ms** perceived latency on a typical connection.
- **SC-2** New workspace creators can create their first team and first issue **within 60 seconds** of signup.
- **SC-3** The interface is fully usable without a mouse for all primary actions (keyboard parity).
- **SC-4** Light and dark themes, plus theme presets, render correctly across all MVP screens with no broken contrast.
- **SC-5** Zero AI dependencies in the production MVP build (verified by dependency audit).

---

## 3. Target Audience

### 3.1 Primary Personas

#### Persona 1 — **Maya, Staff Engineer at a 40-person startup** (Power User)
- Lives in the terminal and IDE; hates mouse-heavy tools.
- Wants keyboard shortcuts, command palette, fast issue creation, deep filtering.
- Cares about cycle planning, code-linkable issues, and not being interrupted by notifications noise.

#### Persona 2 — **Diego, Product Manager** (Planner)
- Owns roadmaps and cross-team prioritization.
- Needs timeline/roadmap views, milestones, capacity visibility, and the ability to share read-only views with stakeholders.
- Not deeply technical; needs approachable onboarding and clear default views.

#### Persona 3 — **Aisha, Product Designer** (Collaborator)
- Files design feedback as issues, attaches mockups, references Figma.
- Wants rich issue descriptions (markdown + image embeds), clear statuses, and mention notifications.
- Lightweight user; values calm visuals and low cognitive load.

#### Persona 4 — **Sven, Operations / Platform Lead** (Coordinator)
- Runs internal initiatives (migrations, compliance, vendor onboarding) on repeating cycles.
- Needs custom workflows (e.g., "Review → Legal → Approved → Done"), labels, and reporting.
- Benefits from the "Flow" mode for work that doesn't fit 2-week sprints.

#### Persona 5 — **Priya, Engineering Manager / Team Lead** (Health Watcher)
- Monitors team load, carry-over, WIP limits, and stale issues.
- Relies on Team Health insights and cycle reports to run retros and rebalance work.

### 3.2 Secondary Audiences

- **Executives / stakeholders** consuming read-only roadmap views.
- **Guest collaborators** (contractors, clients) with scoped access to specific projects.
- **Solo founders / indie hackers** using Tempo as a personal planning surface.

---

## 4. Core Features

> Feature codes (e.g., `F-ISSUE`) are referenced from [§7 Functional Requirements](#7-functional-requirements), [§11 MVP Scope](#11-mvp-scope), and [§17 Acceptance Criteria](#17-acceptance-criteria).

### 4.1 Workspace Creation (`F-WS`)
A workspace is the top-level tenant. Self-serve creation via email or SSO. Each workspace gets a unique slug, branding controls (name, logo, accent), and isolated data.

### 4.2 Team Management (`F-TEAM`)
Workspaces contain multiple **teams**. A team owns its own issues, projects, cycles, labels, and members. Members can belong to multiple teams. Teams have their own sidebar section and landing view.

### 4.3 Issue Tracking (`F-ISSUE`)
The atomic unit of work. Issues have title, description (markdown + attachments), status, assignee, priority, labels, project, cycle, due date, estimates, sub-issues, and relations (blocks / blocked-by / duplicate). Every issue has a unique, human-readable identifier scoped to its workspace (e.g., `TMP-142`).

### 4.4 Projects and Milestones (`F-PROJ`, `F-MILE`)
Projects group related issues toward a defined outcome. Projects have a status (planned / active / paused / completed / canceled), target date, lead, and optional milestones. Milestones are dated checkpoints within a project.

### 4.5 Cycles and Flow Mode (`F-CYCLE`)
Two complementary planning modes:

- **Cycles** — fixed-length, time-boxed iterations (default 2 weeks) with start/end dates, scope, and progress tracking.
- **Flow mode** — a continuous, calendar-free backlog/now/done stream for teams that don't want rigid sprints. Teams choose their mode per team.

### 4.6 Roadmaps (`F-ROAD`)
Timeline visualization of projects, milestones, and dated issues across a team or the whole workspace. Zoomable (week / month / quarter), draggable to reschedule, and shareable as read-only links.

### 4.7 Labels, Priorities, Statuses, Assignees (`F-META`)
- **Labels** — colored, team-scoped tags, optionally grouped (e.g., `type:bug`, `area:auth`).
- **Priorities** — Urgent / High / Medium / Low / None, with visual signal.
- **Statuses** — derived from the team's workflow (see [§5.1](#51-custom-workflow-builder--f-wf)).
- **Assignees** — one or more members per issue (single primary assignee + optional collaborators).

### 4.8 Comments and Activity History (`F-COMMENT`, `F-ACTIVITY`)
Threaded comments with markdown, mentions (`@user`), and issue references (`TMP-12`). Full immutable activity log capturing every field change (status, assignee, priority, label, project, cycle moves).

### 4.9 Notifications (`F-NOTIF`)
In-app notification center plus email digests. Triggers: mentions, assignments, status changes on subscribed issues, due-date reminders, cycle start/end. Granular per-user preferences.

### 4.10 Search and Filtering (`F-SEARCH`, `F-FILTER`)
Global command-palette search across issues, projects, docs, teams, and people. Advanced filtering by any combination of status, assignee, label, priority, project, cycle, date, estimate. Filters are **saveable as "lenses"** and shareable.

### 4.11 Keyboard Shortcuts (`F-KB`)
Comprehensive keyboard layer: command palette (`Cmd/Ctrl+K`), quick issue create (`C`), navigation (`G` then `T/P/I`), status changes, assignment, and more. Every primary action has a shortcut.

### 4.12 Integrations — excluding AI (`F-INT`)
Native, non-AI integrations: Git hosting (GitHub, GitLab, Bitbucket), Slack, Discord, Figma, calendar export (iCal), Zapier/Make webhooks, and a public REST API (see [§12](#12-future-enhancements--todo-scope) for deeper API scope). **No AI-powered integrations in MVP.**

### 4.13 Admin Settings (`F-ADMIN`)
Workspace-level configuration: members and invites, teams, billing, SSO, audit log, branding, default labels/priorities, integration management, and data export.

### 4.14 User Roles and Permissions (`F-ROLES`)
Role-based access: **Owner, Admin, Member, Guest**. Full matrix in [§10](#10-permissions-and-roles).

---

## 5. Unique Differentiators

These are original, **non-AI** capabilities that distinguish Tempo from Linear and other incumbents.

### 5.1 Custom Workflow Builder (`F-WF`)
A visual editor lets each team define its own **status pipeline** (e.g., `Triage → In Design → In Review → Building → Done`), with named states, WIP limits per state, and simple **rule-based automations** on transitions (non-AI: "when issue moves to Done → notify Slack channel X and unassign"). No-code, configurable by admins. Linear's workflows are comparatively rigid; Tempo makes the pipeline a first-class, editable artifact.

### 5.2 Simplified, Role-Based Onboarding (`F-ONBOARD`)
First-run experience asks "what's your role?" (engineer / designer / PM / ops) and seeds the workspace with a **sensible starter template** — relevant default views, labels, a sample project, and a guided tour scoped to that role's typical tasks. Reduces the blank-canvas paralysis that hits non-engineers in Linear.

### 5.3 Team Health Insights (`F-HEALTH`)
A dedicated, always-visible panel surfaces leading indicators — not vanity metrics:

- **Cycle load** — committed vs. completed points per cycle.
- **Carry-over rate** — % of issues rolling into the next cycle.
- **WIP imbalance** — is one person carrying too many in-progress issues?
- **Stale-issue drift** — issues untouched beyond a configurable threshold.
- **Throughput trend** — issues completed per week, with no prediction/AI — pure signal.

These are computed deterministically; there is **no machine learning** involved.

### 5.4 Flexible Project Views (`F-VIEWS`)
Per-team and per-project choice of view: **Board, List, Timeline/Roadmap, and a groupable Spreadsheet view** with inline editing. Views can be saved, named, and shared as **"lenses"** (a URL that encodes the full filter + grouping + sort state).

### 5.5 Advanced, Composable Filters (`F-FILTER`)
Filters are first-class objects: combine any field with AND/OR, nest groups, compare dates ("created in last 7 days", "due before next Monday"), and reference the current user (`@me`), current cycle (`@current-cycle`), etc. Filters are composable, saveable, and shareable.

### 5.6 Flow Mode — Lightweight Planning (`F-CYCLE`)
For teams that find sprints oppressive, **Flow mode** provides a continuous `Backlog → Now → Done` stream with optional WIP limits and no calendar pressure. Teams can switch a project between Cycle and Flow modes without data loss.

### 5.7 Calm Notification Model
Defaults are intentionally quiet: only mentions, direct assignments, and subscribed-issue changes notify. Team-wide noise (every status change) is opt-in, not opt-out. A single "Focus" toggle mutes non-urgent notifications for a set duration.

---

## 6. User Flows

### 6.1 Sign Up and Create a Workspace
1. User lands on marketing site → **Sign up** (email/password or SSO).
2. Email verification.
3. Onboarding wizard: role selection (eng/design/PM/ops) → workspace name + slug → starter template applied.
4. Land on workspace dashboard with seeded sample project + guided tour.

### 6.2 Create a Team
1. From sidebar → **+ New Team**.
2. Enter team name, key (for issue prefix, e.g., `TMP`), choose planning mode (Cycle or Flow).
3. Pick default workflow template or customize.
4. Team appears in sidebar with its own views.

### 6.3 Create and Assign an Issue
1. Press `C` anywhere → quick-create popover.
2. Type title; optional: assignee (`@`), label (`#`), priority, project, cycle via inline tokens.
3. Enter to save → issue gets next sequence ID.
4. Open issue → add description, set status, link sub-issues/relations.
5. Assignee receives notification.

### 6.4 Plan a Project
1. Create project → name, lead, target date, status.
2. Add milestones with dates.
3. Add issues to project (create new or pull from backlog).
4. Switch to Roadmap view → drag milestones/issues on the timeline.
5. Share read-only roadmap link with stakeholders.

### 6.5 Manage a Sprint / Cycle
1. Navigate to team → **Cycles** → **Start new cycle** (dates auto-suggested from team cadence).
2. Scope the cycle: drag issues from backlog into the cycle (or via issue menu).
3. Monitor progress on the cycle dashboard (burndown, completion %, per-member load).
4. At cycle end → review carry-over → start next cycle.

### 6.6 Search and Filter Work
1. `Cmd/Ctrl+K` → type to search issues/projects/people/docs.
2. Or open a team view → use filter chips → build complex AND/OR filters → **Save as lens** → share URL.

### 6.7 Invite Teammates
1. Workspace Settings → **Members** → **Invite**.
2. Enter emails, assign role (Admin/Member/Guest) and team.
3. Invitees receive email → accept → join workspace.

### 6.8 Configure Settings
1. Workspace Settings: branding, SSO, billing, default labels.
2. Team Settings: workflow editor, cycle cadence, members.
3. Personal Settings: notifications, theme, keyboard shortcut hints.

---

## 7. Functional Requirements

Detailed functional specs per feature area.

### 7.1 Workspace (`F-WS`)
- **FR-WS-1** Create workspace via self-serve signup; unique slug enforced.
- **FR-WS-2** Support email/password and SSO (Google, GitHub) at MVP.
- **FR-WS-3** Workspace branding: name, logo upload, accent color (from theme tokens).
- **FR-WS-4** Soft-delete a workspace (30-day recovery), then hard delete.
- **FR-WS-5** Full data export (JSON + issue bodies as Markdown).

### 7.2 Team (`F-TEAM`)
- **FR-TEAM-1** A workspace supports multiple teams; each team has a unique issue-key prefix.
- **FR-TEAM-2** Members can join multiple teams; team membership is distinct from workspace membership.
- **FR-TEAM-3** Each team chooses Cycle or Flow planning mode; switchable with data preserved.
- **FR-TEAM-4** Team-level settings: workflow, labels, default view, cycle cadence.

### 7.3 Issue (`F-ISSUE`)
- **FR-ISSUE-1** Required fields: title, status. Optional: description, assignee(s), priority, labels, project, cycle, due date, estimate, milestone.
- **FR-ISSUE-2** Unique sequential ID per workspace (`TMP-<n>`), never reused.
- **FR-ISSUE-3** Description supports Markdown, image/file attachments (MIME/size-limited), and embedded issue references (`TMP-12` auto-links).
- **FR-ISSUE-4** Relations: blocks / blocked-by / relates-to / duplicate-of (many-to-many).
- **FR-ISSUE-5** Sub-issues: parent/child with roll-up progress on parent.
- **FR-ISSUE-6** Inline editing of all metadata without page reload; optimistic UI.
- **FR-ISSUE-7** Bulk actions on multi-selected issues (status, assignee, label, priority, move to cycle/project, archive).

### 7.4 Project & Milestone (`F-PROJ`, `F-MILE`)
- **FR-PROJ-1** Project fields: name, description, status, lead, start/target dates, team.
- **FR-PROJ-2** Project progress = completed issues / total issues (weighted by estimate if present).
- **FR-PROJ-3** Milestones: name, date, status; render on roadmap and project view.
- **FR-PROJ-4** Project can span one or more teams; issues belong to exactly one project (optional).

### 7.5 Cycle / Flow (`F-CYCLE`)
- **FR-CYCLE-1** Cycle: name, start/end dates, team, scoped issue set.
- **FR-CYCLE-2** One active cycle per team at a time (configurable).
- **FR-CYCLE-3** Cycle dashboard: scope, completion %, burndown chart, per-assignee load, carry-over indicator.
- **FR-CYCLE-4** Flow mode: continuous Now column with optional WIP limit; no dates required.

### 7.6 Roadmap (`F-ROAD`)
- **FR-ROAD-1** Timeline of projects/milestones/dated issues; zoom levels week/month/quarter.
- **FR-ROAD-2** Drag to reschedule; changes persist with optimistic update.
- **FR-ROAD-3** Shareable read-only link (time-limited token).

### 7.7 Metadata: Labels / Priorities / Statuses / Assignees (`F-META`)
- **FR-META-1** Labels: team-scoped, colored, groupable; CRUD by team admins.
- **FR-META-2** Priorities: fixed enum (Urgent/High/Medium/Low/None).
- **FR-META-3** Statuses: defined by team workflow (see `F-WF`).
- **FR-META-4** Assignees: one primary + optional collaborators; both notified.

### 7.8 Comments & Activity (`F-COMMENT`, `F-ACTIVITY`)
- **FR-COMMENT-1** Threaded comments, Markdown, `@mention`, `TMP-<n>` linking, attachments.
- **FR-COMMENT-2** Edit/delete own comments (deletes are soft + audit-logged).
- **FR-ACTIVITY-1** Immutable activity log of all field changes with actor + timestamp.
- **FR-ACTIVITY-2** Activity entries are grouped/collapsible to reduce noise.

### 7.9 Notifications (`F-NOTIF`)
- **FR-NOTIF-1** Triggers: mention, assignment, subscribed-issue change, due reminder, cycle start/end.
- **FR-NOTIF-2** Channels: in-app bell + email digest (instant / daily / weekly / off).
- **FR-NOTIF-3** Per-user preferences; per-team overrides.
- **FR-NOTIF-4** "Focus" mode mutes non-urgent notifications for a chosen duration.

### 7.10 Search & Filter (`F-SEARCH`, `F-FILTER`)
- **FR-SEARCH-1** Global search: issues, projects, docs, teams, people; ranked by recency/relevance.
- **FR-SEARCH-2** Advanced filter builder: any field, AND/OR groups, relative dates, `@me`/`@current-cycle` tokens.
- **FR-FILTER-1** Save filter + grouping + sort as a **lens**; share via URL.

### 7.11 Keyboard Shortcuts (`F-KB`)
- **FR-KB-1** Command palette (`Cmd/Ctrl+K`) for navigation and actions.
- **FR-KB-2** Documented shortcut overlay (`?`).
- **FR-KB-3** Keyboard parity: all primary actions reachable without mouse.

### 7.12 Integrations (non-AI) (`F-INT`)
- **FR-INT-1** GitHub/GitLab/Bitbucket: link PRs/commits to issues, auto-close on merge (configurable).
- **FR-INT-2** Slack/Discord: two-way notifications, `/tempo` slash commands.
- **FR-INT-3** Figma: paste Figma links → embed preview in issue description.
- **FR-INT-4** Calendar: iCal feed of cycles, milestones, due dates.
- **FR-INT-5** Webhooks (in/out) for Zapier/Make.

### 7.13 Admin & Settings (`F-ADMIN`)
- **FR-ADMIN-1** Members, invites, role assignment, SSO config, suspend/remove.
- **FR-ADMIN-2** Audit log of admin and sensitive actions.
- **FR-ADMIN-3** Billing (seats, plan, invoices) via billing provider.
- **FR-ADMIN-4** Default labels/priorities, branding, data export.

### 7.14 Roles & Permissions (`F-ROLES`)
See [§10](#10-permissions-and-roles).

---

## 8. Non-Functional Requirements

### 8.1 Performance
- **NFR-PERF-1** Perceived latency **< 200 ms** for core interactions (create/assign/status/search) via optimistic updates.
- **NFR-PERF-2** Initial page load **< 2.5 s** on a mid-tier laptop over 4G (LCP).
- **NFR-PERF-3** Search returns results **< 300 ms** for workspaces up to 50k issues.
- **NFR-PERF-4** Smooth 60 fps for drag-and-drop (board, roadmap) on supported devices.

### 8.2 Scalability
- **NFR-SCAL-1** Support **up to 10k issues per team** and **up to 500 members per workspace** without architecture changes.
- **NFR-SCAL-2** Horizontal scaling of stateless API; read replicas for list/search queries.
- **NFR-SCAL-3** Pagination/cursor-based loading on all list endpoints; no unbounded queries.

### 8.3 Security
- **NFR-SEC-1** TLS 1.2+ in transit; encryption at rest for the database and object storage.
- **NFR-SEC-2** SSO (OIDC/SAML) for paid plans; MFA for all accounts.
- **NFR-SEC-3** Row-level workspace isolation; every query scoped by `workspaceId`.
- **NFR-SEC-4** Least-privilege secrets, rotated; no secrets in client bundles.
- **NFR-SEC-5** OWASP Top-10 mitigations: CSRF tokens, CSP, input validation, parameterized queries.
- **NFR-SEC-6** GDPR/CCPA: data export and deletion on request.

### 8.4 Accessibility
- **NFR-A11Y-1** WCAG 2.1 AA compliance for all MVP screens.
- **NFR-A11Y-2** Full keyboard operability with visible focus states.
- **NFR-A11Y-3** Semantic HTML, ARIA where needed, color-contrast ≥ 4.5:1 for text.
- **NFR-A11Y-4** Screen-reader-tested flows: issue create, board, search.

### 8.5 Reliability
- **NFR-REL-1** Target **99.9%** monthly uptime for the hosted product.
- **NFR-REL-2** Automated daily backups with point-in-time recovery (≤ 15 min RPO, ≤ 1 h RTO).
- **NFR-REL-3** Graceful degradation: if real-time layer fails, polling fallback keeps the app usable.

### 8.6 Usability
- **NFR-USE-1** First-time user creates a team + first issue **within 60 s**.
- **NFR-USE-2** Responsive from 360 px (mobile) to ultrawide; primary flows usable on tablet.
- **NFR-USE-3** Light/dark themes + theme presets; no broken contrast in either.
- **NFR-USE-4** Consistent component system (shadcn-based) across all screens.

---

## 9. Data Models

High-level entity definitions. Relationships use standard cardinality notation. Field types are indicative.

### 9.1 User
```
User
  id            UUID (PK)
  email         string (unique)
  name          string
  avatarUrl     string?
  locale        string
  createdAt     timestamp
  status        enum {active, suspended}
```
Relationships: has many `WorkspaceMembership`, `TeamMembership`, `Issue` (assigned), `Comment`, `Notification`.

### 9.2 Workspace
```
Workspace
  id            UUID (PK)
  slug          string (unique)
  name          string
  logoUrl       string?
  accent        string (token name)
  plan          enum {free, pro, enterprise}
  issueSeq      int (workspace-wide counter for human IDs)
  createdAt     timestamp
```
Relationships: has many `Team`, `WorkspaceMembership`, `Label` (workspace-level defaults), `Integration`.

### 9.3 WorkspaceMembership (join)
```
WorkspaceMembership
  id            UUID (PK)
  userId        UUID (FK → User)
  workspaceId   UUID (FK → Workspace)
  role          enum {owner, admin, member, guest}
  joinedAt      timestamp
```

### 9.4 Team
```
Team
  id            UUID (PK)
  workspaceId   UUID (FK → Workspace)
  name          string
  key           string (unique within workspace, e.g., "TMP")
  planningMode  enum {cycle, flow}
  workflowId    UUID (FK → Workflow)
  cycleCadence  json (interval, startDay)
  createdAt     timestamp
```
Relationships: has many `Issue`, `Project`, `Cycle`, `Label`, `TeamMembership`.

### 9.5 TeamMembership (join)
```
TeamMembership
  id            UUID (PK)
  userId        UUID (FK → User)
  teamId        UUID (FK → Team)
  role          enum {lead, member}
```

### 9.6 Workflow / Status
```
Workflow
  id            UUID (PK)
  teamId        UUID (FK → Team)
  name          string
  states        Status[]  (ordered)

Status
  id            UUID
  name          string
  type          enum {backlog, started, completed, canceled}
  color         string (token)
  wipLimit      int?
  order         int
```

### 9.7 Project
```
Project
  id            UUID (PK)
  teamId        UUID (FK → Team)  -- primary team; can reference others
  name          string
  description   text
  status        enum {planned, active, paused, completed, canceled}
  leadId        UUID? (FK → User)
  startDate     date?
  targetDate    date?
  createdAt     timestamp
```
Relationships: has many `Issue`, `Milestone`.

### 9.8 Milestone
```
Milestone
  id            UUID (PK)
  projectId     UUID (FK → Project)
  name          string
  date          date
  status        enum {planned, reached}
```

### 9.9 Issue
```
Issue
  id            UUID (PK)
  workspaceId   UUID (FK → Workspace)  -- for RLS / ID sequencing
  teamId        UUID (FK → Team)
  number        int (team-scoped sequence → human ID TMP-<n>)
  title         string
  description   text (Markdown)
  statusId      UUID (FK → Status)
  priority      enum {urgent, high, medium, low, none}
  assigneeId    UUID? (FK → User, primary)
  projectId     UUID? (FK → Project)
  cycleId       UUID? (FK → Cycle)
  milestoneId   UUID? (FK → Milestone)
  parentId      UUID? (FK → Issue, self-ref → sub-issues)
  dueDate       date?
  estimate      int? (story points)
  createdAt     timestamp
  updatedAt     timestamp
  createdById   UUID (FK → User)
  archivedAt    timestamp?
```
Relationships: many-to-many `Label` (via `IssueLabel`), many-to-many `User` (collaborators), many-to-many `Issue` (relations via `IssueRelation`), has many `Comment`, `Activity`, `Attachment`.

### 9.10 IssueRelation (join, self-ref)
```
IssueRelation
  id          UUID (PK)
  sourceId    UUID (FK → Issue)
  targetId    UUID (FK → Issue)
  type        enum {blocks, blocked_by, relates_to, duplicate_of}
```

### 9.11 Label
```
Label
  id            UUID (PK)
  teamId        UUID? (FK → Team)   -- null = workspace-level
  name          string
  color         string (token)
  group         string?             -- e.g., "type", "area"
  description   string?
```

### 9.12 Comment
```
Comment
  id            UUID (PK)
  issueId       UUID (FK → Issue)
  parentId      UUID? (FK → Comment)  -- threading
  authorId      UUID (FK → User)
  body          text (Markdown)
  createdAt     timestamp
  updatedAt     timestamp
  deletedAt     timestamp?
```

### 9.13 Activity
```
Activity
  id            UUID (PK)
  issueId       UUID (FK → Issue)
  actorId       UUID (FK → User)
  type          enum {created, status_changed, assigned, priority_changed,
                       labeled, project_changed, cycle_changed, ...}
  fromValue     json?
  toValue       json?
  createdAt     timestamp
```

### 9.14 Cycle
```
Cycle
  id            UUID (PK)
  teamId        UUID (FK → Team)
  name          string
  number        int                -- cycle N
  startDate     date
  endDate       date
  status        enum {active, completed, future}
```
Relationships: many-to-many `Issue` (via cycle assignment on Issue.cycleId).

### 9.15 Notification
```
Notification
  id            UUID (PK)
  userId        UUID (FK → User)
  type          enum {mention, assigned, subscribed_change, due_reminder, cycle_event}
  issueId       UUID? (FK → Issue)
  actorId       UUID? (FK → User)
  payload       json
  readAt        timestamp?
  createdAt     timestamp
```

### 9.16 Integration
```
Integration
  id            UUID (PK)
  workspaceId   UUID (FK → Workspace)
  type          enum {github, gitlab, bitbucket, slack, discord, figma, ical, webhook}
  config        json (encrypted secrets)
  createdBy     UUID (FK → User)
  createdAt     timestamp
  enabled       boolean
```

### 9.17 Entity Relationship Summary
```
Workspace ──< Team ──< Issue >── Label
   │            │       │
   │            ├──< Project ──< Milestone
   │            │       └──< Issue
   │            ├──< Cycle ──── Issue
   │            ├──< Workflow ── Status ── Issue
   │            └──< Label
   │
   ├──< WorkspaceMembership >── User
   │            └──< TeamMembership >── Team
   │
   └──< Integration

Issue ──< Comment (threaded)
Issue ──< Activity
Issue ──< Notification (via users)
Issue >── Issue (sub-issues, relations)
```

---

## 10. Permissions and Roles

### 10.1 Role Definitions

| Role | Scope | Description |
|---|---|---|
| **Owner** | Workspace | Singular or few; full control including deletion and billing transfer. |
| **Admin** | Workspace | Manages members, teams, settings, integrations, billing. Cannot delete workspace or transfer ownership. |
| **Member** | Team(s) | Creates/edits issues and projects within teams they belong to; manages own notifications/profile. |
| **Guest** | Project-scoped | Limited access to specific projects/issues only; no team-wide visibility. |

### 10.2 Permission Matrix

| Capability | Owner | Admin | Member | Guest |
|---|:---:|:---:|:---:|:---:|
| View workspace dashboard | ✅ | ✅ | ✅ | Limited |
| Create/edit/delete own issues | ✅ | ✅ | ✅ | ✅ (scoped) |
| Edit others' issues | ✅ | ✅ | ✅ (in team) | ❌ |
| Bulk-edit issues | ✅ | ✅ | ✅ (in team) | ❌ |
| Create projects | ✅ | ✅ | ✅ (in team) | ❌ |
| Manage team workflow / labels | ✅ | ✅ | Team lead only | ❌ |
| Start/close cycles | ✅ | ✅ | Team lead only | ❌ |
| Invite members | ✅ | ✅ | ❌ | ❌ |
| Manage roles | ✅ | ✅ | ❌ | ❌ |
| Manage integrations | ✅ | ✅ | ❌ | ❌ |
| Manage billing | ✅ | ✅ | ❌ | ❌ |
| Configure SSO | ✅ | ✅ | ❌ | ❌ |
| View audit log | ✅ | ✅ | ❌ | ❌ |
| Export workspace data | ✅ | ✅ | ❌ | ❌ |
| Delete workspace | ✅ | ❌ | ❌ | ❌ |
| Transfer ownership | ✅ | ❌ | ❌ | ❌ |

**Team Lead** is a sub-role of Member scoped to a team: can configure that team's workflow, labels, and cycles.

---

## 11. MVP Scope

The MVP is a **launch-ready, no-AI** version. It must be usable end-to-end by a real team to plan and ship work.

### 11.1 In Scope (MVP)

| Feature | Code |
|---|---|
| Workspace creation (email + SSO Google/GitHub) | `F-WS` |
| Team management (multiple teams, Cycle/Flow) | `F-TEAM` |
| Issue tracking (full metadata, relations, sub-issues, bulk actions) | `F-ISSUE` |
| Projects & milestones | `F-PROJ`, `F-MILE` |
| Cycles + Flow mode | `F-CYCLE` |
| Roadmap (timeline, drag, share link) | `F-ROAD` |
| Labels / priorities / statuses / assignees | `F-META` |
| Custom workflow builder (non-AI rules) | `F-WF` |
| Comments + activity history | `F-COMMENT`, `F-ACTIVITY` |
| Notifications (in-app + email) | `F-NOTIF` |
| Search + advanced filters + saved lenses | `F-SEARCH`, `F-FILTER` |
| Views: board, list, spreadsheet, timeline | `F-VIEWS` |
| Keyboard shortcuts + command palette | `F-KB` |
| Role-based onboarding | `F-ONBOARD` |
| Team Health insights (deterministic) | `F-HEALTH` |
| Roles & permissions (Owner/Admin/Member/Guest) | `F-ROLES` |
| Integrations: GitHub, Slack, Figma, iCal, webhooks | `F-INT` |
| Admin settings (members, billing, branding, export, audit log) | `F-ADMIN` |
| Light/dark themes + theme presets, responsive, a11y AA | (cross-cutting) |

### 11.2 Explicitly Excluded from MVP

- **All AI features** (see [§12](#12-future-enhancements--todo-scope)).
- Public API / marketplace (a basic REST API is MVP; full public API + marketplace is post-MVP).
- Native mobile apps (responsive web only at MVP).
- SAML/SCIM enterprise SSO (Google/GitHub OIDC at MVP; SAML post-MVP).
- Advanced analytics dashboards (Team Health is MVP; deeper analytics post-MVP).
- Real-time collaborative multi-cursor editing.

### 11.3 MVP Build Priority (sequencing)

1. **P0 — Core tracking:** Workspace, Teams, Issues, Statuses, Labels, Priorities, Assignees, Comments, Activity.
2. **P0 — Planning:** Projects, Milestones, Cycles/Flow, Board + List views.
3. **P1 — Speed layer:** Command palette, keyboard shortcuts, advanced filters + saved lenses, spreadsheet view.
4. **P1 — Collaboration:** Notifications, mentions, GitHub + Slack integrations.
5. **P2 — Polish & insight:** Roadmap, Custom workflow builder, Team Health, onboarding, theme presets, a11y pass.

---

## 12. Future Enhancements / TODO Scope

Advanced capabilities for later versions. **All AI features live here only.**

### 12.1 Non-AI Future Enhancements

- **Full public REST + GraphQL API** with OAuth apps and rate limiting.
- **Third-party marketplace / integration directory.**
- **Native mobile apps** (iOS/Android) with offline-capable issue triage.
- **Advanced analytics** suite (cycle trends, lead time, throughput forecasting — deterministic, no ML).
- **SAML / SCIM** enterprise SSO and automated provisioning.
- **Public roadmap / changelog** publishing for customer-facing teams.
- **Time tracking** with effort vs. estimate reporting.
- **Custom fields** (text, number, date, select) per team/project.
- **Program/board-level views** for multi-team portfolio management.
- **Document/wiki** module with bi-directional issue linking.
- **Email-in** issues (create issues by emailing an address).

### 12.2 AI Features — EXPLICITLY DEFERRED (TODO)

> These are intentionally **not** in the MVP. They are listed as future scope. AI-related features are deferred to reduce MVP complexity (see [§16](#16-risks-and-constraints)).

- **TODO: AI-assisted issue creation** — draft structured issues from rough notes or transcripts.
- **TODO: AI-powered smart prioritization** — suggest ordering of backlog based on impact/effort signals.
- **TODO: AI-generated project summaries** — weekly narrative summaries of project progress.
- **TODO: AI-based duplicate issue detection** — surface likely duplicates at creation time.
- **TODO: AI productivity insights** — natural-language answers about team velocity and blockers.
- **TODO: AI workflow recommendations** — suggest workflow/WIP adjustments from historical data.

Any future AI work must be opt-in, workspace-gated, and clearly labeled in the UI.

---

## 13. UI/UX Requirements

### 13.1 Design Style — "Calm Velocity"
- **Calm:** generous whitespace, restrained color, soft borders, subtle motion. Low visual noise; information density without clutter.
- **Velocity:** instant feedback (optimistic UI), keyboard-first, minimal modals, inline editing everywhere.
- **Identity:** Tempo's own visual language — distinct color tokens, typography, and spacing rhythm; not a Linear skin.

### 13.2 Layout & Navigation
- Persistent **left sidebar**: workspace switcher, team sections (Inbox, My Issues, Active Cycle, Projects, Views), and workspace-level items (Roadmap, Members, Settings).
- **Command palette** (`Cmd/Ctrl+K`) as the universal navigation/action hub.
- **Top context bar** per screen with breadcrumbs, view switcher, filters, and share.
- Collapsible sidebar; responsive collapse on smaller viewports.

### 13.3 Dashboard / Home
- Personal "Today" view: assigned issues, due soon, mentions, active cycle summary.
- Team Health panel (load, carry-over, WIP, stale) for the user's primary team.

### 13.4 Issue List / Board / Spreadsheet Views
- **List:** dense, sortable, inline-editable rows, multi-select for bulk actions.
- **Board:** columns = workflow statuses; drag to transition; WIP-limit indicators.
- **Spreadsheet:** groupable, inline-editable cells, frozen key columns.
- All views support filter chips, saved lenses, and share.

### 13.5 Issue Detail Page
- Split layout: left = description + comments + activity; right = metadata panel (status, assignee, priority, labels, project, cycle, due, estimate, relations, sub-issues).
- Inline edit on every field; activity grouped/collapsible.
- Rich Markdown editor with live preview, attachments, `@mention`, `TMP-<n>` linking, Figma embed.

### 13.6 Project & Roadmap Pages
- Project page: header (status, lead, dates, progress), view switcher, milestone strip, issue list/board.
- Roadmap: timeline (week/month/quarter zoom), drag to reschedule, milestone markers, share read-only.

### 13.7 Workspace Settings
- Sections: General, Members, Teams, Integrations, Billing, SSO, Audit Log, Branding, Export.
- Consistent settings shell with secondary navigation; destructive actions require confirmation.

### 13.8 Theming & Tokens
- Use **semantic theme tokens** (not raw hex/rgb) so all screens work across light/dark and presets.
- Accent color and branding are workspace-configurable but drawn from the token system.
- Accessibility: maintain WCAG AA contrast in every theme/preset.

### 13.9 Responsiveness & Motion
- Fully responsive 360 px → ultrawide; primary flows usable on tablet.
- Subtle, purposeful motion (transitions on status change, board drag); respects `prefers-reduced-motion`.

---

## 14. Technical Considerations

### 14.1 Recommended Tech Stack (MVP — no AI)

> Frontend aligns with the current repository (Next.js 16, React 19, TypeScript strict, Tailwind v4, shadcn `radix-nova`). Backend is a standalone NestJS API service.

**Frontend**
- **Next.js 16** (App Router, React Server Components by default; client islands for interactivity).
- **React 19**, **TypeScript** (strict).
- **Tailwind CSS v4** with semantic theme tokens + presets.
- **shadcn/ui** (`radix-nova` style) as the component foundation.
- TanStack Table for list/spreadsheet views; dnd-kit for board/roadmap drag.

**Backend**
- **NestJS** — standalone REST API service with module-based architecture (Node.js + TypeScript). Clean separation of controllers, services, repositories, and guards.
- **Prisma** — type-safe ORM for database access, schema migrations, and query building.
- **BullMQ** — Redis-backed job queue for async workloads (email digests, notification fan-out, Team Health snapshot computation, webhook delivery, data exports).

**Database**
- **PostgreSQL** (primary relational store) with row-level security keyed by `workspaceId`. Schema and migrations managed via Prisma.
- **Redis** for caching, rate limiting, realtime pub/sub, and BullMQ job queues.

**Realtime**
- WebSockets (or Server-Sent Events) with Redis pub/sub fan-out; polling fallback for resilience.

**Authentication**
- Email/password + OIDC (Google, GitHub) at MVP; session via secure, HTTP-only cookies.
- NestJS guards for role-based access; MFA for all accounts.

**Search**
- PostgreSQL full-text search for MVP (with trigram for fuzzy); upgrade path to a dedicated search engine (e.g., OpenSearch/Typesense) post-MVP.

**File Storage**
- S3-compatible object storage for attachments; signed URLs; virus scan on upload.

**Deployment / Infra**
- Frontend: Edge/static rendering where possible; Node runtimes for dynamic routes.
- Backend: Dockerized NestJS service; horizontal scaling; internal API behind a gateway.
- CI/CD with preview environments per PR; automated Prisma migrations.

**Observability**
- Structured logging, metrics, tracing; error reporting; uptime monitoring.

**Quality Gates**
- TypeScript strict, Biome (lint/format for frontend), ESLint + Prettier (backend), unit + integration tests; build/lint must pass pre-merge; `prisma generate` validated in CI.

### 14.2 Out of MVP Tech Stack
- **No AI/ML services, LLM APIs, vector databases, or inference infrastructure** in the MVP build. A dependency audit must confirm none are pulled in.

---

## 15. Success Metrics

### 15.1 Acquisition & Activation
- **Workspace creation rate** — new workspaces/week (target: +X% WoW post-launch).
- **Time-to-first-issue** — median minutes from signup to first created issue (target: < 5 min).
- **Activation rate** — % of new workspaces that create ≥ 1 team + 5 issues within 24 h (target: ≥ 60%).

### 15.2 Engagement
- **Weekly Active Users (WAU)** and **WAU/MAU** stickiness.
- **Issues completed per active user per week** (productivity proxy).
- **Keyboard-action ratio** — % of primary actions performed via keyboard (health of the speed layer).

### 15.3 Retention
- **Day-7 / Day-30 retention** for new workspaces.
- **Net retention** (expansion via seats) for paid workspaces.

### 15.4 Collaboration / Virality
- **Invite rate** — invites sent per workspace within first 7 days.
- **Acceptance rate** — % of invites accepted.
- **Multi-member activation** — % of workspaces with ≥ 3 active members in week 1.

### 15.5 Delivery Outcomes
- **Issue completion rate** — completed / created per cycle.
- **Cycle carry-over rate** — downward trend over time as planning improves.
- **Project completion rate** — % of projects reaching `completed` by target date.

### 15.6 Quality
- **Core-interaction latency** — p95 < 200 ms.
- **Uptime** — ≥ 99.9%/month.
- **Crash/error rate** — < 0.5% of sessions.

---

## 16. Risks and Constraints

### 16.1 Technical Risks
- **R-TECH-1** Realtime sync complexity under concurrent edits → mitigate with operational rules (last-write-wins on discrete fields) and polling fallback.
- **R-TECH-2** Search performance degradation at scale → start with Postgres FTS, plan migration path early.
- **R-TECH-3** Optimistic UI edge cases causing perceived data loss → robust rollback on mutation failure.

### 16.2 Product Risks
- **R-PROD-1** Feature creep diluting the "calm velocity" promise → strict MVP gate; every addition must earn its place.
- **R-PROD-2** Non-engineers (design/PM/ops) finding the tool too developer-centric → role-based onboarding and approachable defaults.
- **R-PROD-3** Standing out in a crowded category → invest in differentiators ([§5](#5-unique-differentiators)) and brand identity.

### 16.3 Legal & Compliance Risks
- **R-LEGAL-1** GDPR/CCPA data handling across regions → export/delete on request, regional data residency roadmap.
- **R-LEGAL-2** SSO/billing integration security → least-privilege, audit logging, vendor due diligence.

### 16.4 UX Risks
- **R-UX-1** Keyboard layer overwhelming new users → progressive disclosure, `?` help, sensible defaults.
- **R-UX-2** Theming/presets breaking contrast → automated contrast checks in CI.

### 16.5 Business Risks
- **R-BIZ-1** Free-tier abuse → seat-based limits and fair-use caps.
- **R-BIZ-2** Slow enterprise uptake → SAML/SCIM and admin controls in post-MVP roadmap.

### 16.6 Constraint: AI Intentionally Deferred
- **R-SCOPE-1** **AI-related features are intentionally excluded from the MVP to reduce complexity, cost, and risk.** AI adds infrastructure (model serving, vector stores), compliance surface (data processing for inference), and unpredictable quality. Deferring AI keeps the MVP focused on the core differentiators (speed, custom workflows, Team Health, flexible views) and shippable on a deterministic, auditable stack. All AI items are tracked as TODOs in [§12.2](#122-ai-features--explicitly-deferred-todo).

---

## 17. Acceptance Criteria

The MVP is "done" when **all** of the following are satisfied.

### 17.1 Functional Acceptance
- **AC-1** A new user can sign up, create a workspace, a team, and their first issue **within 60 seconds** (verified by usability test with ≥ 5 first-time users).
- **AC-2** Full issue lifecycle is operable: create → assign → label → prioritize → transition through a custom workflow → comment → close — end to end, including activity log.
- **AC-3** Both planning modes work: a team can run a **Cycle** (with start/end, scoping, dashboard) and a **Flow** stream (with WIP limit).
- **AC-4** A project with milestones renders on the **Roadmap**; dragging reschedules; a read-only share link opens for a non-member.
- **AC-5** **Custom workflow builder** lets an admin define states + transition rules (e.g., auto-notify Slack on Done) without code.
- **AC-6** **Advanced filters** (AND/OR, relative dates, `@me`, `@current-cycle`) work and can be **saved as a lens** and shared by URL.
- **AC-7** All four views (board, list, spreadsheet, timeline) render for a team/project with correct grouping/sort/filter.
- **AC-8** **Search** (`Cmd/Ctrl+K`) returns ranked results for issues, projects, people across the workspace in < 300 ms.
- **AC-9** **Keyboard parity**: every primary action is reachable without a mouse; documented in the `?` overlay.
- **AC-10** **Notifications** fire correctly for mentions, assignments, subscribed changes; email digest configurable; Focus mode mutes non-urgent.
- **AC-11** **Roles** behave per the [§10.2 matrix](#102-permission-matrix); a Guest cannot see team-wide data outside their scoped project.
- **AC-12** **Integrations** (GitHub PR auto-close, Slack notify, Figma embed, iCal feed, webhooks) function per spec.
- **AC-13** **Team Health** panel displays load, carry-over, WIP imbalance, and stale drift with correct (deterministic) values.
- **AC-14** **Admin settings** cover members, invites, roles, branding, export, and audit log.

### 17.2 Non-Functional Acceptance
- **AC-15** Core interactions complete with **< 200 ms** perceived latency (p95) via optimistic UI.
- **AC-16** Lighthouse/validated **LCP < 2.5 s** on the dashboard for a typical workspace.
- **AC-17** **WCAG 2.1 AA** passes on all MVP screens (automated + manual audit).
- **AC-18** Light/dark themes + at least one alternate preset render with no contrast failures.
- **AC-19** Responsive from **360 px** to ultrawide; primary flows pass on tablet.
- **AC-20** Row-level workspace isolation verified (no cross-workspace data leakage in tests).

### 17.3 Scope Acceptance
- **AC-21** **Dependency audit confirms zero AI/ML dependencies** in the production MVP build.
- **AC-22** All P0 features shipped; P1 shipped; P2 (roadmap/workflow/health/onboarding/theming/a11y) shipped or explicitly deferred with owner + date.
- **AC-23** `build`, `lint`, and `check` pass cleanly; no unresolved critical defects in the release branch.
- **AC-24** Data export (JSON + Markdown) produces a complete, importable archive.

---

*End of PRD.*
