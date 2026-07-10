# 8. Development Backlog

**Product:** Tempo  
**Document:** Development Backlog  
**Version:** 1.0  
**Status:** Draft for planning  
**Owner:** Engineering / Product  
**Last Updated:** 2026-07-09  
**Source:** `docs/PRD.md`, `docs/PRD-USER-FLOWS.md`, `docs/PRD-INFORMATION-ARCHITECTURE.md`,
`docs/API-SPECIFICATION.md`, `docs/PRD-UI-WIREFRAMES.md`, `docs/PRD-COMPONENT-PLAN.md`

This backlog converts the PRD into engineering epics and small implementation tasks. Tasks are intentionally scoped so
they can become individual issues. AI features are excluded from this MVP backlog.

## 8.1 Priority Legend

| Priority | Meaning |
|---|---|
| P0 | Required for the core MVP path. |
| P1 | Required for launch quality and collaboration. |
| P2 | Important polish, insight, or admin completeness. |

## [x] 8.2 Epic 1: Project Foundation 

**Goal:** Establish app structure, shared contracts, and development guardrails.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| ENG-001 | P0 | Scaffold workspace-scoped route tree from IA. | Routes exist for auth, onboarding, dashboard, issues, projects, cycles, settings. |
| ENG-002 | P0 | Define shared TypeScript DTOs from API spec. | Frontend and backend use consistent entity types. |
| ENG-003 | P0 | Create shared API client wrapper. | Handles JSON, errors, auth redirects, and request IDs. |
| ENG-004 | P0 | Add route permission helpers. | Owner/admin/member/guest checks are reusable. |
| ENG-005 | P0 | Add page-level loading, error, not-found patterns. | Core routes render consistent loading/error states. |
| ENG-006 | P1 | Add mock data adapters for early UI development. | Screens can render without full backend readiness. |
| ENG-007 | P1 | Add basic telemetry/logging hooks. | Key user actions and API failures can be traced. |

## 8.3 Epic 2: Authentication and Sessions

**Goal:** Allow users to sign up, sign in, sign out, and resume sessions.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| AUTH-001 | P0 | Implement email/password signup endpoint. | Creates user and starts verification flow. |
| AUTH-002 | P0 | Implement email/password login endpoint. | Valid credentials create secure session. |
| AUTH-003 | P0 | Implement logout endpoint. | Session is cleared and user returns to login. |
| AUTH-004 | P0 | Implement current session endpoint. | Returns current user and workspaces. |
| AUTH-005 | P0 | Build auth page UI. | Login/register modes, validation, loading, OAuth buttons render. |
| AUTH-006 | P1 | Implement Google OAuth flow. | User can sign in with Google. |
| AUTH-007 | P1 | Implement GitHub OAuth flow. | User can sign in with GitHub. |
| AUTH-008 | P1 | Add invite-aware auth behavior. | Invite token context is shown and accepted after auth. |
| AUTH-009 | P2 | Add forgot-password flow. | User can request reset and set new password. |

## 8.4 Epic 3: Workspace Onboarding

**Goal:** Get a new user from signup to workspace, team, and first issue setup.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| WS-001 | P0 | Implement workspace create endpoint. | Creates workspace and owner membership. |
| WS-002 | P0 | Implement slug availability endpoint. | Returns availability and suggestions. |
| WS-003 | P0 | Build workspace create step. | Name, slug, accent, validation, submit state work. |
| WS-004 | P0 | Build role template step. | Engineer/designer/product/ops selection is persisted in onboarding state. |
| WS-005 | P0 | Build planning mode step. | Cycle/Flow and cadence fields validate. |
| WS-006 | P0 | Implement starter template application. | Labels and sample project are created from selected role. |
| WS-007 | P0 | Build first team step. | Creates team, workflow, statuses, and lead membership. |
| WS-008 | P1 | Build invite step. | Pasted emails, role, team assignment, skip flow work. |
| WS-009 | P1 | Add onboarding completion redirect. | Completed onboarding lands on dashboard. |

## 8.5 Epic 4: Workspace Shell and Navigation

**Goal:** Provide the core authenticated app layout and navigation system.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| NAV-001 | P0 | Build workspace shell layout. | Sidebar, topbar, and main content frame render for workspace routes. |
| NAV-002 | P0 | Build workspace switcher. | User can switch between accessible workspaces. |
| NAV-003 | P0 | Build workspace sidebar. | Workspace, teams, views, settings sections render from data. |
| NAV-004 | P0 | Build breadcrumb system. | Workspace routes show contextual breadcrumbs. |
| NAV-005 | P1 | Build command menu shell. | `Cmd/Ctrl+K` opens searchable command dialog. |
| NAV-006 | P1 | Add command navigation items. | Dashboard, issues, projects, cycles, settings are reachable. |
| NAV-007 | P1 | Add global create menu. | Create issue is available from topbar and keyboard shortcut. |
| NAV-008 | P1 | Add responsive sidebar behavior. | Mobile uses drawer/sheet; desktop is collapsible. |

## 8.6 Epic 5: Teams and Workflows

**Goal:** Support team creation, membership, planning mode, workflow statuses, and workflow rules.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| TEAM-001 | P0 | Implement team list endpoint. | Returns teams visible to current user. |
| TEAM-002 | P0 | Implement team create endpoint. | Creates team, workflow, statuses, and creator lead membership. |
| TEAM-003 | P0 | Implement team update endpoint. | Name, key, planning mode, cadence can update with validation. |
| TEAM-004 | P1 | Implement team members endpoints. | Add/remove/update team members. |
| TEAM-005 | P0 | Implement workflow read endpoint. | Returns workflow statuses and rules. |
| TEAM-006 | P1 | Implement workflow update endpoint. | Statuses can be added, edited, reordered, deleted with remapping. |
| TEAM-007 | P1 | Implement workflow rule CRUD. | Non-AI transition rules can be created and toggled. |
| TEAM-008 | P1 | Build team settings general screen. | Name/key/planning mode form works. |
| TEAM-009 | P1 | Build workflow editor screen. | Status list and rule list can be managed. |
| TEAM-010 | P2 | Add WIP limit warnings. | Board/status changes warn when WIP limit is exceeded. |

## 8.7 Epic 6: Issues Core

**Goal:** Implement issue creation, listing, editing, status transitions, archiving, relations, and subscriptions.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| ISSUE-001 | P0 | Implement issue list endpoint. | Supports workspace/team filters and pagination. |
| ISSUE-002 | P0 | Implement issue create endpoint. | Creates issue with atomic workspace sequence number. |
| ISSUE-003 | P0 | Implement issue detail endpoint. | Returns issue, labels, collaborators, relations, sub-issues, attachments. |
| ISSUE-004 | P0 | Implement issue update endpoint. | Metadata fields update with activity entries. |
| ISSUE-005 | P0 | Implement status transition side effects. | `startedAt`, `completedAt`, activity, notifications are set. |
| ISSUE-006 | P0 | Build create issue modal. | Required title, metadata fields, submit, success toast work. |
| ISSUE-007 | P0 | Build issue list table. | Rows show ID, title, status, priority, assignee, labels, due date. |
| ISSUE-008 | P0 | Build issue row inline edits. | Status, assignee, priority, labels update optimistically. |
| ISSUE-009 | P1 | Build issue board view. | Issues group by workflow status. |
| ISSUE-010 | P1 | Add drag status transition. | Dragging card updates status and rolls back on failure. |
| ISSUE-011 | P1 | Implement bulk issue update endpoint. | Bulk status/assignee/label/priority/project/cycle/archive works. |
| ISSUE-012 | P1 | Build bulk toolbar. | Multi-select actions are available to members and hidden for guests. |
| ISSUE-013 | P1 | Implement issue relations endpoints. | Add/remove blocks, blocked-by, relates-to, duplicate-of. |
| ISSUE-014 | P1 | Implement issue subscribe endpoints. | Current user can subscribe/unsubscribe. |
| ISSUE-015 | P1 | Implement issue archive/delete/restore. | Soft-delete and restore behavior works. |

## 8.8 Epic 7: Issue Detail Collaboration

**Goal:** Build the full issue detail surface with comments, activity, attachments, relations, and sub-issues.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| DETAIL-001 | P0 | Build issue detail layout. | Split description/comments/activity and metadata panel render. |
| DETAIL-002 | P0 | Build issue header. | Title, identifier, status, priority, subscribe, more actions render. |
| DETAIL-003 | P0 | Build metadata panel. | Status, assignee, labels, project, cycle, due date, estimate are editable. |
| DETAIL-004 | P0 | Build description editor. | Markdown description can be edited and saved. |
| DETAIL-005 | P0 | Implement comments list endpoint. | Comments paginate and include author data. |
| DETAIL-006 | P0 | Implement comment create endpoint. | Markdown comment creates activity and mention notifications. |
| DETAIL-007 | P0 | Build comment composer/thread. | User can add comments and see optimistic pending state. |
| DETAIL-008 | P1 | Implement comment edit/delete endpoints. | Authors can edit and soft-delete comments. |
| DETAIL-009 | P1 | Build activity log. | Field changes and comments display chronologically. |
| DETAIL-010 | P1 | Build relations section. | Add/remove issue relations from detail page. |
| DETAIL-011 | P1 | Build sub-issues section. | Child issues list and create action work. |
| DETAIL-012 | P1 | Implement attachment upload URL flow. | Files get signed upload URLs and complete as attachments. |
| DETAIL-013 | P1 | Build attachments section. | Uploaded files list, download, and delete actions work. |

## 8.9 Epic 8: Labels, Pickers, and Shared Issue Controls

**Goal:** Build reusable controls that power issue, project, and cycle screens.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| CTRL-001 | P0 | Build `StatusBadge`. | Displays workflow status consistently. |
| CTRL-002 | P0 | Build `PriorityBadge`. | Displays all priority values. |
| CTRL-003 | P0 | Build `AssigneePicker`. | Selects/clears active workspace members. |
| CTRL-004 | P0 | Build `LabelPicker`. | Selects/removes team and workspace labels. |
| CTRL-005 | P0 | Build `ProjectSelector`. | Selects/clears accessible projects. |
| CTRL-006 | P0 | Build `CycleSelector`. | Selects/clears active/future cycles. |
| CTRL-007 | P0 | Build `TeamSelector`. | Selects team context for list screens. |
| CTRL-008 | P1 | Implement label list endpoint. | Returns labels for workspace/team. |
| CTRL-009 | P1 | Implement team label CRUD. | Team leads/admins can manage labels. |
| CTRL-010 | P1 | Build label settings manager. | Create/edit/delete labels from settings. |

## 8.10 Epic 9: Projects and Milestones

**Goal:** Support project planning, milestones, progress, and project issue scope.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| PROJ-001 | P0 | Implement project list endpoint. | Supports team/status/search filters. |
| PROJ-002 | P0 | Implement project create endpoint. | Creates project with team, lead, dates, status. |
| PROJ-003 | P0 | Implement project detail endpoint. | Returns project, progress, milestones. |
| PROJ-004 | P0 | Implement project update endpoint. | Metadata edits validate and persist. |
| PROJ-005 | P0 | Build project list screen. | Cards/table show status, lead, progress, target date. |
| PROJ-006 | P0 | Build project create modal. | Name/team/lead/dates validate. |
| PROJ-007 | P0 | Build project detail screen. | Header, milestones, issue scope render. |
| PROJ-008 | P1 | Implement milestone CRUD. | Create/edit/delete milestone works. |
| PROJ-009 | P1 | Build milestone strip/editor. | Milestones show and can be managed. |
| PROJ-010 | P1 | Build project issue scope tabs. | List/board/timeline tabs render project issues. |
| PROJ-011 | P1 | Implement project delete behavior. | Project can be deleted with issue unlink confirmation. |

## 8.11 Epic 10: Cycles and Flow Mode

**Goal:** Enable cycle planning, cycle dashboard, issue scoping, closing cycles, and Flow mode display.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| CYCLE-001 | P0 | Implement cycle list endpoint. | Returns active/future/completed cycles by team. |
| CYCLE-002 | P0 | Implement cycle create endpoint. | Validates dates, planning mode, one active cycle. |
| CYCLE-003 | P0 | Implement cycle detail endpoint. | Returns cycle metrics, issues, load by assignee. |
| CYCLE-004 | P0 | Implement cycle update endpoint. | Dates/status can update with constraints. |
| CYCLE-005 | P0 | Implement add/remove cycle issue endpoints. | Scope can be changed for active/future cycles. |
| CYCLE-006 | P0 | Build cycles overview screen. | Active cycle and history render. |
| CYCLE-007 | P0 | Build start cycle modal. | Team leads/admins can start a cycle. |
| CYCLE-008 | P0 | Build cycle detail dashboard. | Progress, load, burndown, scope render. |
| CYCLE-009 | P1 | Build cycle close dialog. | Carry-over choices are shown and persisted. |
| CYCLE-010 | P1 | Implement Flow mode endpoint. | Returns backlog/now/done stream for Flow teams. |
| CYCLE-011 | P1 | Build Flow mode summary view. | Flow teams do not show cycle-only actions. |

## 8.12 Epic 11: Dashboard and Team Health

**Goal:** Provide daily personal work overview and deterministic team health signals.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| DASH-001 | P0 | Build dashboard data loader. | Fetches assigned, due soon, mentions, active cycle. |
| DASH-002 | P0 | Build assigned issues card. | Current user's active assigned issues render. |
| DASH-003 | P0 | Build due soon card. | Due/overdue issues render with links. |
| DASH-004 | P0 | Build active cycle card. | Shows active cycle progress and links. |
| DASH-005 | P1 | Implement team health endpoint. | Returns load, carry-over, WIP, stale, throughput. |
| DASH-006 | P1 | Build team health card. | Metrics render without AI dependencies. |
| DASH-007 | P1 | Implement on-demand health snapshot endpoint. | Team lead/admin can request snapshot with rate limit. |
| DASH-008 | P2 | Add dashboard empty states. | First-run and no-work states have clear CTAs. |

## 8.13 Epic 12: Search, Filters, Views, and Lenses

**Goal:** Make work findable and shareable through search, composable filters, and saved lenses.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| SEARCH-001 | P0 | Implement workspace search endpoint. | Returns ranked issues, projects, teams, people. |
| SEARCH-002 | P0 | Add search results to command menu. | `Cmd/Ctrl+K` finds issues/projects/people. |
| SEARCH-003 | P0 | Implement issue URL filter parsing. | Issue list filters are URL-backed. |
| SEARCH-004 | P1 | Implement filter preview endpoint. | Advanced filter grammar validates and returns results. |
| SEARCH-005 | P1 | Build issue filter bar. | Status, assignee, label, priority, cycle, due, search work. |
| SEARCH-006 | P1 | Implement lens CRUD endpoints. | Personal/team lenses can be created, updated, deleted. |
| SEARCH-007 | P1 | Build save lens dialog. | Active filters can be saved as personal/team lens. |
| SEARCH-008 | P1 | Build views list and lens detail route. | Saved lens renders same filter/view state. |
| SEARCH-009 | P2 | Add spreadsheet view. | Inline editable grouped table renders. |
| SEARCH-010 | P2 | Add timeline issue view. | Dated issues render on timeline. |

## 8.14 Epic 13: Notifications

**Goal:** Notify users about mentions, assignments, subscribed changes, due reminders, and cycle events.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| NOTIF-001 | P0 | Implement notification creation service. | Issue/comment/status events can queue notifications. |
| NOTIF-002 | P0 | Implement notification list endpoint. | Current user can list workspace notifications. |
| NOTIF-003 | P0 | Implement mark read/unread endpoints. | Single and all-read actions work. |
| NOTIF-004 | P0 | Build notification bell. | Unread count and quick access render. |
| NOTIF-005 | P1 | Build inbox page. | Notifications filter by all/mentions/assignments/subscribed. |
| NOTIF-006 | P1 | Implement notification preferences endpoints. | User can read/update preferences. |
| NOTIF-007 | P1 | Build notification preferences UI. | Email frequency, triggers, focus mode are configurable. |
| NOTIF-008 | P1 | Add email digest job. | Daily/weekly digests enqueue through background worker. |
| NOTIF-009 | P2 | Add Focus mode suppression. | Non-urgent notifications are muted until focus end. |

## 8.15 Epic 14: Roadmap and Sharing

**Goal:** Provide timeline planning for projects, milestones, and dated issues with read-only sharing.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| ROAD-001 | P1 | Implement roadmap endpoint. | Returns projects, milestones, dated issues by scope/date range. |
| ROAD-002 | P1 | Build roadmap page skeleton. | Timeline frame, zoom controls, filters render. |
| ROAD-003 | P1 | Build roadmap timeline items. | Projects, milestones, issues render on week/month/quarter views. |
| ROAD-004 | P1 | Implement roadmap reschedule endpoint. | Drag updates project/milestone/issue dates. |
| ROAD-005 | P1 | Add optimistic roadmap reschedule. | UI updates immediately and rolls back on failure. |
| ROAD-006 | P1 | Implement roadmap share link endpoint. | Tokenized read-only link is created. |
| ROAD-007 | P1 | Build shared roadmap route. | Public token route renders read-only timeline. |
| ROAD-008 | P2 | Add share link revoke/expiry management. | Admins/leads can manage active links. |

## 8.16 Epic 15: Workspace Settings and Admin

**Goal:** Complete workspace administration for members, teams, labels, integrations, billing, security, audit, and export.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| ADMIN-001 | P0 | Build settings shell and nav. | Settings sections render with secondary navigation. |
| ADMIN-002 | P0 | Build general settings form. | Name, slug, accent, logo can update. |
| ADMIN-003 | P0 | Implement member list endpoint. | Members and invites list with role/status. |
| ADMIN-004 | P0 | Implement invite create/resend/revoke endpoints. | Admins can manage invites. |
| ADMIN-005 | P0 | Build members table. | Role/status filters and member actions render. |
| ADMIN-006 | P0 | Build invite members sheet. | Email paste, role, team/project scope work. |
| ADMIN-007 | P1 | Implement member role/status/remove endpoints. | Cannot remove/demote last owner. |
| ADMIN-008 | P1 | Build teams settings table. | Create/edit/delete teams from settings. |
| ADMIN-009 | P1 | Build integrations grid. | Provider cards show connected/disconnected state. |
| ADMIN-010 | P1 | Implement integration CRUD endpoints. | Owner/admin can connect, update, disable integrations. |
| ADMIN-011 | P1 | Build billing summary screen. | Plan, seats, status, checkout/portal actions render. |
| ADMIN-012 | P1 | Implement billing checkout/webhook. | Plan changes update workspace billing status. |
| ADMIN-013 | P1 | Build SSO settings screen. | Google/GitHub SSO config can be viewed/updated. |
| ADMIN-014 | P1 | Implement audit log endpoint. | Owner/admin can filter audit entries. |
| ADMIN-015 | P1 | Build audit log table. | Actor/action/target/time render with filters. |
| ADMIN-016 | P1 | Implement workspace export endpoints. | Export can be queued and downloaded. |
| ADMIN-017 | P1 | Build export screen. | Export status, request, download UI work. |
| ADMIN-018 | P2 | Build workspace delete/restore flow. | Owner can soft-delete and restore within recovery window. |

## 8.17 Epic 16: Integrations and Webhooks

**Goal:** Support MVP non-AI integrations for GitHub, Slack, Figma, iCal, and webhooks.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| INT-001 | P1 | Implement provider OAuth callback handler. | Signed state connects provider to workspace. |
| INT-002 | P1 | Implement GitHub integration config. | Workspace can connect GitHub. |
| INT-003 | P1 | Implement GitHub webhook receiver. | PR/commit events can link to issues. |
| INT-004 | P1 | Implement auto-close on merge rule. | Linked issue can close on merge when enabled. |
| INT-005 | P1 | Implement Slack integration config. | Workspace can connect Slack channel. |
| INT-006 | P1 | Implement Slack notification action. | Workflow rule can notify channel. |
| INT-007 | P1 | Implement Figma link embed resolver. | Figma URLs render preview metadata in issue body/comment. |
| INT-008 | P1 | Implement iCal feed token endpoint. | Calendar URL returns cycle/milestone/due events. |
| INT-009 | P1 | Implement outbound webhook delivery job. | Events post to configured webhook with retry. |
| INT-010 | P2 | Build webhook test action. | Admin can test endpoint and see response. |

## 8.18 Epic 17: Realtime, Jobs, and Reliability

**Goal:** Make optimistic UI resilient and support async work.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| REL-001 | P1 | Set up background job queue. | Email, export, webhook, health jobs can enqueue. |
| REL-002 | P1 | Implement workspace events stream. | Clients receive issue/notification updates. |
| REL-003 | P1 | Add polling fallback for realtime. | UI remains usable if event stream fails. |
| REL-004 | P1 | Add optimistic mutation rollback helper. | Failed mutations revert local UI. |
| REL-005 | P1 | Add rate limiting middleware. | Auth, invite, export, snapshot endpoints are limited. |
| REL-006 | P1 | Add service health/readiness endpoints. | `/healthz` and `/readyz` return expected checks. |
| REL-007 | P2 | Add structured audit logging service. | Sensitive admin actions create audit entries. |

## 8.19 Epic 18: Accessibility, Responsiveness, and Keyboard

**Goal:** Meet the PRD requirements for keyboard parity, responsive behavior, and WCAG AA.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| A11Y-001 | P0 | Add visible focus states check for core screens. | Auth, onboarding, issue list/detail, settings are keyboard navigable. |
| A11Y-002 | P0 | Ensure dialogs/sheets have accessible titles. | Create issue, invite, cycle, project, delete dialogs pass checks. |
| A11Y-003 | P0 | Add keyboard shortcuts. | `Cmd/Ctrl+K`, `C`, `?`, navigation shortcuts work. |
| A11Y-004 | P1 | Build shortcut overlay. | `?` opens documented shortcut dialog. |
| A11Y-005 | P1 | Add mobile layouts for core screens. | Ten wireframe screens are usable at 360px. |
| A11Y-006 | P1 | Add reduced-motion handling. | Motion respects `prefers-reduced-motion`. |
| A11Y-007 | P1 | Run screen reader pass on primary flows. | Issue create, issue list, issue detail, search pass manual review. |
| A11Y-008 | P2 | Add automated contrast checks for themes. | Light/dark/default preset pass WCAG AA for text. |

## 8.20 Epic 19: Testing and Release Readiness

**Goal:** Verify core flows, permissions, and non-functional requirements before launch.

| ID | Priority | Task | Acceptance Criteria |
|---|---:|---|---|
| QA-001 | P0 | Add unit tests for validation schemas. | Auth, workspace, team, issue, project, cycle validation covered. |
| QA-002 | P0 | Add integration tests for issue lifecycle. | Create -> assign -> status -> comment -> complete passes. |
| QA-003 | P0 | Add permission tests. | Owner/admin/member/guest matrix is enforced. |
| QA-004 | P0 | Add workspace isolation tests. | Cross-workspace reads/writes are rejected. |
| QA-005 | P1 | Add onboarding E2E test. | Signup -> workspace -> team -> first issue passes. |
| QA-006 | P1 | Add project/cycle E2E tests. | Project milestone and cycle scoping flows pass. |
| QA-007 | P1 | Add notification tests. | Mentions, assignment, subscribed changes create notifications. |
| QA-008 | P1 | Add export test. | JSON + Markdown export includes core entities. |
| QA-009 | P1 | Add performance smoke checks. | Search and core optimistic mutations meet target in seeded workspace. |
| QA-010 | P1 | Add dependency audit check for AI exclusion. | Production dependency audit confirms no AI/ML dependencies. |
| QA-011 | P2 | Add visual regression snapshots. | Core screen layouts are covered in light/dark modes. |

## 8.21 Suggested MVP Milestones

### Milestone 1: Core Foundation

- Epic 1: Project Foundation
- Epic 2: Authentication and Sessions
- Epic 3: Workspace Onboarding
- Epic 4: Workspace Shell and Navigation

### Milestone 2: Core Tracking

- Epic 5: Teams and Workflows
- Epic 6: Issues Core
- Epic 7: Issue Detail Collaboration
- Epic 8: Labels, Pickers, and Shared Issue Controls

### Milestone 3: Planning

- Epic 9: Projects and Milestones
- Epic 10: Cycles and Flow Mode
- Epic 11: Dashboard and Team Health

### Milestone 4: Speed and Collaboration

- Epic 12: Search, Filters, Views, and Lenses
- Epic 13: Notifications
- Epic 14: Roadmap and Sharing

### Milestone 5: Admin and Integrations

- Epic 15: Workspace Settings and Admin
- Epic 16: Integrations and Webhooks
- Epic 17: Realtime, Jobs, and Reliability

### Milestone 6: Launch Hardening

- Epic 18: Accessibility, Responsiveness, and Keyboard
- Epic 19: Testing and Release Readiness
