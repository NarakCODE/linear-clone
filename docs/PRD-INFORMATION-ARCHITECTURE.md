# Information Architecture (IA)

**Product:** Tempo
**Document:** Information Architecture — Pages, Routes & Navigation
**Version:** 1.0
**Status:** Draft for review
**Owner:** Product / Frontend
**Last Updated:** 2026-07-09

> This document defines the **page structure, URL model, and navigation system** for Tempo, ready to drop into the Next.js App Router. It is the frontend counterpart to [`PRD.md`](./PRD.md) and [`PRD-USER-FLOWS.md`](./PRD-USER-FLOWS.md).
>
> Conventions below follow the existing repository patterns: route groups (`(main)`, `(external)`), co-located `_components/`, typed `sidebarItems`, and the shadcn `radix-nova` shell.

---

## Table of Contents

1. [IA Principles](#1-ia-principles)
2. [Routing Strategy & Conventions](#2-routing-strategy--conventions)
3. [Top-Level Route Map](#3-top-level-route-map)
4. [Full App Router Tree](#4-full-app-router-tree)
5. [Route Specifications (per page)](#5-route-specifications-per-page)
6. [URL & Query Conventions](#6-url--query-conventions)
7. [Navigation System](#7-navigation-system)
8. [Sidebar Information Architecture](#8-sidebar-information-architecture)
9. [Command Palette IA](#9-command-palette-ia)
10. [Feature → Route Mapping](#10-feature--route-mapping)
11. [Empty, Loading & Error States](#11-empty-loading--error-states)
12. [Co-location & File Conventions](#12-co-location--file-conventions)

---

## 1. IA Principles

| # | Principle | Rationale |
|---|---|---|
| P1 | **Workspace-scoped by default** | Every authenticated URL begins with `/[workspaceSlug]`. RLS + mental model alignment (PRD §8.3). |
| P2 | **URLs are the source of truth** | Views, filters, and selections are encoded in the URL so they are shareable ("lenses", PRD §5.4). |
| P3 | **Flat where possible, nested where meaningful** | Issues/projects/cycles are peer sections under the workspace, not buried under teams in the URL. Team context is a *filter*, not a path segment. |
| P4 | **Route groups for layout, not for semantics** | `(main)` / `(external)` group shared layouts; they don't appear in URLs. |
| P5 | **Co-located components** | Each route owns its `_components/`. Shared code lives in `src/components/` (per `AGENTS.md`). |
| P6 | **Server Components by default** | `page.tsx`/`layout.tsx` stay server-side; interactivity moves to dedicated client islands. |
| P7 | **Keyboard-reachable** | Every primary destination has a command-palette entry and (where useful) a shortcut. |

---

## 2. Routing Strategy & Conventions

### 2.1 App Router layout

Tempo uses the Next.js **App Router** with these route groups mirroring the current repo:

```
src/app/
├─ (external)/          ← public marketing, landing, shared read-only views
├─ (main)/              ← authenticated, workspace-scoped app
│  ├─ auth/             ← login / register / SSO callbacks
│  └─ [workspaceSlug]/  ← the product (everything below is workspace-scoped)
└─ layout.tsx           ← root <html>, fonts, providers
```

### 2.2 Dynamic segments

| Segment | Type | Notes |
|---|---|---|
| `[workspaceSlug]` | dynamic | One per workspace; RLS scope root. |
| `[issueId]` | dynamic | Human ID (`PLT-142`) or UUID. |
| `[projectId]` | dynamic | Project slug or UUID. |
| `[cycleId]` | dynamic | Cycle number or UUID. |
| `[teamKey]` | dynamic | Team issue-prefix key (`PLT`). |
| `[...not-found]` | catch-all | Workspace-scoped 404. |

### 2.3 Co-location rule (from `AGENTS.md`)

- Route page: `page.tsx` (Server Component by default).
- Screen components: `_components/` beside the route.
- Shared dashboard pieces: `src/app/(main)/[workspaceSlug]/_components/`.
- Shared app components: `src/components/`.
- Local shadcn: `src/components/ui/` (do not modify).

---

## 3. Top-Level Route Map

The full authenticated surface, scoped by `[workspaceSlug]`. (Slugs shown as `/[workspaceSlug]/…`; in production this resolves to e.g. `/northwind-labs/…`.)

### 3.1 Workspace root & personal

```
/[workspaceSlug]                          → redirect → /[workspaceSlug]/dashboard
/[workspaceSlug]/dashboard                → personal "Today" + Team Health
/[workspaceSlug]/inbox                    → notifications center
/[workspaceSlug]/my-issues                → issues assigned to / created by me
```

### 3.2 Issues (the core)

```
/[workspaceSlug]/issues                   → all issues (cross-team list/board)
/[workspaceSlug]/issues/[issueId]         → issue detail
```

### 3.3 Projects & Roadmap

```
/[workspaceSlug]/projects                 → projects list
/[workspaceSlug]/projects/[projectId]     → project detail (issues + milestones)
/[workspaceSlug]/roadmap                  → cross-workspace timeline
```

### 3.4 Cycles / Flow

```
/[workspaceSlug]/cycles                   → cycles overview (active + history)
/[workspaceSlug]/cycles/[cycleId]         → cycle detail (scope, burndown, load)
```

### 3.5 Teams

```
/[workspaceSlug]/teams                    → teams list
/[workspaceSlug]/teams/[teamKey]          → team landing (its issues/projects/cycles)
```

### 3.6 Views (saved lenses)

```
/[workspaceSlug]/views                    → saved lenses (personal + team)
/[workspaceSlug]/views/[lensId]           → rendered saved view
```

### 3.7 Workspace settings

```
/[workspaceSlug]/settings                         → redirect → General
/[workspaceSlug]/settings/general                 → name, slug, branding, accent
/[workspaceSlug]/settings/members                 → members + invites + roles
/[workspaceSlug]/settings/teams                   → teams admin (create/edit/delete)
/[workspaceSlug]/settings/labels                  → workspace-level labels
/[workspaceSlug]/settings/workflows               → (redirects to team workflow editor)
/[workspaceSlug]/settings/integrations            → GitHub/Slack/Figma/iCal/webhooks
/[workspaceSlug]/settings/billing                 → plan, seats, invoices
/[workspaceSlug]/settings/security                → SSO, MFA, sessions
/[workspaceSlug]/settings/audit-log               → admin audit trail
/[workspaceSlug]/settings/export                  → data export
```

### 3.8 Team settings (nested under team)

```
/[workspaceSlug]/teams/[teamKey]/settings         → redirect → General
/[workspaceSlug]/teams/[teamKey]/settings/general → name, key, planning mode
/[workspaceSlug]/teams/[teamKey]/settings/workflow → custom workflow builder
/[workspaceSlug]/teams/[teamKey]/settings/labels  → team-scoped labels
/[workspaceSlug]/teams/[teamKey]/settings/members → team membership + leads
```

### 3.9 Personal settings (account, not workspace)

```
/account/profile           → name, avatar, locale
/account/notifications     → notification preferences
/account/appearance        → theme, dark mode, presets
/account/shortcuts         → keyboard shortcut reference
/account/sessions          → active sessions, sign out
```

### 3.10 Public / external

```
/                                    → marketing landing (route group (external))
/shared/[token]                      → read-only roadmap / lens share link
/auth/login                          → login (email/SSO)
/auth/register                       → signup
/auth/sso/callback                   → SSO redirect target
```

---

## 4. Full App Router Tree

The complete folder structure to scaffold. Route groups in parentheses do **not** appear in URLs.

```
src/app/
│
├─ layout.tsx                                    # root: <html>, fonts, ThemeProvider, Toaster
│
├─ (external)/
│  ├─ page.tsx                                   # marketing landing
│  └─ shared/
│     └─ [token]/
│        └─ page.tsx                             # read-only shared roadmap/lens
│
├─ (main)/
│  │
│  ├─ auth/
│  │  ├─ login/page.tsx
│  │  ├─ register/page.tsx
│  │  └─ sso/callback/page.tsx
│  │
│  └─ [workspaceSlug]/
│     │
│     ├─ layout.tsx                              # workspace shell: sidebar + topbar + <Outlet/>
│     │
│     ├─ page.tsx                                # redirect → ./dashboard
│     ├─ dashboard/
│     │  ├─ page.tsx
│     │  └─ _components/                         # today-view, team-health-panel
│     │
│     ├─ inbox/
│     │  ├─ page.tsx
│     │  └─ _components/
│     │
│     ├─ my-issues/
│     │  ├─ page.tsx
│     │  └─ _components/
│     │
│     ├─ issues/
│     │  ├─ page.tsx                             # cross-team list/board w/ filter
│     │  ├─ _components/                         # issue-list, issue-board, filter-bar
│     │  └─ [issueId]/
│     │     ├─ page.tsx                          # issue detail
│     │     └─ _components/                      # issue-header, metadata-panel,
│     │                                          #   comment-thread, activity-log
│     │
│     ├─ projects/
│     │  ├─ page.tsx                             # projects list
│     │  ├─ _components/
│     │  └─ [projectId]/
│     │     ├─ page.tsx                          # project detail
│     │     └─ _components/                      # project-header, milestone-strip,
│     │                                          #   project-view-switcher
│     │
│     ├─ roadmap/
│     │  ├─ page.tsx
│     │  └─ _components/                         # timeline, gantt-bar, zoom-control
│     │
│     ├─ cycles/
│     │  ├─ page.tsx                             # cycles overview
│     │  ├─ _components/
│     │  └─ [cycleId]/
│     │     ├─ page.tsx                          # cycle detail
│     │     └─ _components/                      # cycle-dashboard, burndown, load-chart
│     │
│     ├─ teams/
│     │  ├─ page.tsx                             # teams list
│     │  ├─ _components/
│     │  ├─ [teamKey]/
│     │  │  ├─ page.tsx                          # team landing
│     │  │  ├─ _components/                      # team-issues, team-cycles
│     │  │  └─ settings/
│     │  │     ├─ page.tsx                       # redirect → general
│     │  │     ├─ general/page.tsx
│     │  │     ├─ workflow/page.tsx              # custom workflow builder
│     │  │     ├─ workflow/_components/
│     │  │     ├─ labels/page.tsx
│     │  │     └─ members/page.tsx
│     │  └─ _components/
│     │
│     ├─ views/
│     │  ├─ page.tsx                             # saved lenses
│     │  ├─ _components/
│     │  └─ [lensId]/
│     │     └─ page.tsx                          # rendered saved view
│     │
│     ├─ settings/
│     │  ├─ page.tsx                             # redirect → general
│     │  ├─ layout.tsx                           # settings secondary nav shell
│     │  ├─ general/page.tsx
│     │  ├─ members/page.tsx
│     │  │  └─ _components/                      # invite-sheet, members-table
│     │  ├─ teams/page.tsx
│     │  ├─ labels/page.tsx
│     │  ├─ integrations/page.tsx
│     │  │  └─ _components/                      # github-config, slack-config
│     │  ├─ billing/page.tsx
│     │  ├─ security/page.tsx
│     │  ├─ audit-log/page.tsx
│     │  └─ export/page.tsx
│     │
│     └─ [...not-found]/
│        └─ page.tsx                             # workspace-scoped 404
│
└─ account/                                      # personal (cross-workspace)
   ├─ layout.tsx
   ├─ profile/page.tsx
   ├─ notifications/page.tsx
   ├─ appearance/page.tsx
   ├─ shortcuts/page.tsx
   └─ sessions/page.tsx
```

### Notes on the tree

- **`/[workspaceSlug]/layout.tsx`** is the application shell (sidebar + topbar). It validates the slug, loads workspace + current user membership, and enforces RLS scope for all nested routes.
- **`settings/layout.tsx`** wraps the settings sections with a secondary navigation rail (same pattern as the repo's existing dashboard layouts).
- **`account/`** is intentionally **outside** `[workspaceSlug]` — it is the user's cross-workspace profile, accessible from the avatar menu regardless of workspace.
- **`(external)/shared/[token]`** serves PRD §7.6 `FR-ROAD-3` and §5.4 lens sharing — a public, token-gated, read-only renderer.

---

## 5. Route Specifications (per page)

Each entry: **purpose · primary audience · key content · data dependencies · access**.

### 5.1 `/[workspaceSlug]/dashboard` — Home
- **Purpose:** Personal landing; "what should I work on today?"
- **Audience:** All members.
- **Content:** Today list (assigned, due soon, mentions), Active Cycle summary, Team Health panel (PRD §5.3).
- **Data:** current user, assigned issues, active cycle(s), health metrics.
- **Access:** Member+.

### 5.2 `/[workspaceSlug]/inbox` — Notifications
- **Purpose:** Notification center (PRD §4.9).
- **Content:** Filterable feed (all / mentions / assignments / subscribed), mark-read, Focus toggle.
- **Access:** Member+.

### 5.3 `/[workspaceSlug]/my-issues` — My Work
- **Purpose:** Issues assigned to / created by me, grouped by status.
- **Access:** Member+.

### 5.4 `/[workspaceSlug]/issues` — Issues Hub
- **Purpose:** Cross-team issue browser (PRD §4.3, §4.10).
- **Content:** View switcher (List / Board / Spreadsheet), filter bar, saved-lens application, bulk-select toolbar.
- **Query params:** `?team=`, `?view=`, `?status=`, `?assignee=`, `?label=`, `?priority=`, `?cycle=`, `?sort=`, `?group=`, `?q=` (see §6).
- **Access:** Member+ (Guest: scoped subset).

### 5.5 `/[workspaceSlug]/issues/[issueId]` — Issue Detail
- **Purpose:** Full issue surface (PRD §13.5).
- **Content:** Split layout — description/comments/activity (left) + metadata panel (right).
- **Interactions:** Inline edit all fields; status transitions (F8); comment/mention (F10); relations; sub-issues.
- **Access:** Member+ with view on issue's team (Guest: scoped project issues only).

### 5.6 `/[workspaceSlug]/projects` — Projects List
- **Purpose:** Browse/create projects (PRD §4.4).
- **Content:** Cards/table: name, status, lead, progress, target date.
- **Access:** Member+.

### 5.7 `/[workspaceSlug]/projects/[projectId]` — Project Detail
- **Purpose:** Single project workspace.
- **Content:** Header (status, lead, dates, progress), milestone strip, view switcher (issues board/list/timeline).
- **Access:** Member+.

### 5.8 `/[workspaceSlug]/roadmap` — Roadmap
- **Purpose:** Cross-workspace timeline (PRD §4.6).
- **Content:** Zoomable timeline (week/month/quarter); drag to reschedule; filters; **Share** button → `/shared/[token]`.
- **Access:** Member+ (read-only link is public).

### 5.9 `/[workspaceSlug]/cycles` & `/[workspaceSlug]/cycles/[cycleId]`
- **Purpose:** Sprint/cycle management (PRD §4.5).
- **Content (overview):** active cycle highlighted, history list, "Start new cycle".
- **Content (detail):** scope, burndown, per-assignee load, carry-over, close action.
- **Access:** Member+; lead-only to start/close.

### 5.10 `/[workspaceSlug]/teams` & `/[workspaceSlug]/teams/[teamKey]`
- **Purpose:** Team navigation (PRD §4.2).
- **Content (list):** all teams with membership + counts.
- **Content (team landing):** that team's issues, projects, cycles, and views in one screen.
- **Access:** Member of team (or workspace Admin+).

### 5.11 `/[workspaceSlug]/teams/[teamKey]/settings/*`
- **Purpose:** Team-scoped configuration (PRD §5.1, §7.4).
- **workflow:** visual custom-workflow builder (states, WIP limits, non-AI rules).
- **labels:** team-scoped label CRUD.
- **members:** team membership + Team Lead assignment.
- **Access:** Team Lead or workspace Admin+.

### 5.12 `/[workspaceSlug]/views` & `/[workspaceSlug]/views/[lensId]`
- **Purpose:** Saved lenses (PRD §5.4, §5.5).
- **Content (list):** personal + team lenses.
- **Content (lens):** renders the encoded filter+group+sort+view.
- **Access:** Member+; team lenses require team membership.

### 5.13 `/[workspaceSlug]/settings/*`
- **Purpose:** Workspace administration (PRD §4.13, §10).
- **general:** name, slug, branding, accent (theme token).
- **members:** invite, roles, suspend/remove (F5, F7-admin).
- **teams:** create/edit/delete teams.
- **labels:** workspace-level default labels.
- **integrations:** GitHub/Slack/Figma/iCal/webhooks (PRD §7.12).
- **billing:** plan, seats, invoices.
- **security:** SSO, MFA, active sessions.
- **audit-log:** admin/sensitive action trail (PRD `FR-ADMIN-2`).
- **export:** JSON + Markdown export (`FR-WS-5`).
- **Access:** Admin+ for most; Owner-only for billing ownership transfer / deletion.

### 5.14 `/account/*`
- **Purpose:** Personal, cross-workspace account.
- **Access:** Authenticated user (no workspace context).

### 5.15 `/(external)/shared/[token]`
- **Purpose:** Read-only, token-gated view of a roadmap or lens (PRD §5.4, §7.6).
- **Access:** Anyone with the token; no account required.

---

## 6. URL & Query Conventions

### 6.1 URL design rules

- **Lowercase, kebab-case** for all slugs and paths.
- **Human IDs in URLs:** `/issues/PLT-142` (not UUID) — matches PRD §7.3 `FR-ISSUE-2`.
- **No trailing slashes.**
- **Team context is a query param, not a path segment** in the issues hub (`?team=PLT`), keeping cross-team browsing natural. Team-*scoped* deep areas (cycles/projects owned by a team) still resolve via their own paths.

### 6.2 Canonical query vocabulary

Applied on `issues`, `projects`, `cycles`, and `views/[lensId]`:

| Param | Values | Example |
|---|---|---|
| `view` | `list` \| `board` \| `spreadsheet` \| `timeline` | `?view=board` |
| `team` | team key | `?team=PLT` |
| `status` | status id/name, comma-list | `?status=in-progress,in-review` |
| `assignee` | `@me`, user id, comma-list | `?assignee=@me` |
| `label` | label id/name, comma-list | `?label=type:bug` |
| `priority` | `urgent,high,medium,low,none` | `?priority=high,urgent` |
| `cycle` | `@current`, cycle id | `?cycle=@current` |
| `project` | project id | `?project=auth-migration` |
| `due` | relative expr | `?due=before:next-monday` |
| `created` | relative expr | `?created=last:14d` |
| `q` | full-text query | `?q=staging+db` |
| `sort` | field:asc/desc | `?sort=priority:desc,due:asc` |
| `group` | field name | `?group=status` |

### 6.3 Tokens (relative filters)

- `@me` — current user.
- `@current` / `@current-cycle` — active cycle.
- Relative dates — `last:7d`, `next:30d`, `before:next-monday` (parsed client+server side).

### 6.4 Deep-linking & lenses

- A saved **lens** is a stored, named combination of the above params. Its URL is shareable:
  `/northwind-labs/views/my-active-bugs` (resolves the stored filter set).
- The raw query string is always valid on `/issues` — a lens is sugar over a canonical URL.

### 6.5 Issue detail focus

- `/issues/PLT-142` — full detail page.
- `/issues/PLT-142#comment-<id>` — deep-link to a specific comment.

---

## 7. Navigation System

Tempo uses **three parallel navigation channels** (PRD §13.2):

| Channel | Primary use | Mechanism |
|---|---|---|
| **Left sidebar** | Spatial navigation between sections | Persistent, collapsible; workspace switcher + team sections + settings. |
| **Command palette** | Speed navigation & actions | `Cmd/Ctrl+K`; fuzzy search across pages, issues, projects, people; action triggers. |
| **In-page navigation** | Movement *within* a section | Breadcrumbs, tabs, view switchers, filter chips. |

### 7.1 Top bar (global, in workspace shell)

- **Left:** workspace switcher (dropdown of user's workspaces) + breadcrumb.
- **Center:** search trigger (opens command palette).
- **Right:** "Create" button (`C`), notifications bell (`inbox`), Focus toggle, avatar menu (account, theme, sign out).

### 7.2 Breadcrumbs

Per screen, context-aware:
`Northwind Labs / Platform / Issues / PLT-142`
Each crumb is clickable to its route.

---

## 8. Sidebar Information Architecture

The sidebar is data-driven via a typed `sidebarItems` config (matching the repo's existing `src/navigation/sidebar/sidebar-items.ts` pattern). Structure:

```
┌─────────────────────────────────────┐
│ [Workspace Switcher ▾]              │  Northwind Labs
│                                     │
│ ▸ Workspace                         │
│    Dashboard          ⌘1            │  /[ws]/dashboard
│    Inbox              ⌘2            │  /[ws]/inbox
│    My Issues          ⌘3            │  /[ws]/my-issues
│    Roadmap            ⌘4            │  /[ws]/roadmap
│                                     │
│ ▸ Teams                              │  (one expandable group per team)
│    ▾ Platform (PLT)                 │  current team highlighted
│       Issues                        │  /[ws]/issues?team=PLT
│       Projects                      │  /[ws]/projects?team=PLT
│       Cycles                        │  /[ws]/cycles?team=PLT
│       Views                         │  /[ws]/views?team=PLT
│       Team settings   ⚙             │  /[ws]/teams/PLT/settings
│    ▸ Design (DES)                   │  …
│                                     │
│ ▸ Views                              │  saved lenses (personal)
│    My active bugs                   │  /[ws]/views/<lensId>
│    …                                │
│                                     │
│ ▸ Settings                           │  (Admin+ visible; members see subset)
│    Members                          │  /[ws]/settings/members
│    Integrations                     │  /[ws]/settings/integrations
│    …                                │
│                                     │
│ ─────────────────────────────────── │
│ [+ New Team]                        │
│                                     │
│ [👤 Maya ▾]                         │  account menu (profile, theme, sign out)
└─────────────────────────────────────┘
```

### 8.1 Sidebar groups

| Group | Items | Visibility |
|---|---|---|
| **Workspace** | Dashboard, Inbox, My Issues, Roadmap | All members |
| **Teams** | one subgroup per joined team (Issues/Projects/Cycles/Views/Settings) | Members of each team |
| **Views** | user's + team's saved lenses | Owner of lens / team members |
| **Settings** | Members, Integrations, Billing, Security, Audit Log, Export, General | Admin+ (Members: General only) |

### 8.2 Dynamic badge/counter rules

- **Inbox** — unread notification count badge.
- **My Issues** — count of issues assigned & not completed.
- **Team → Cycles** — "active" indicator when a cycle is running.
- **Settings → Members** — pending-invite count.

### 8.3 Collapsed state

Sidebar collapses to icon-rail on narrow viewports and via toggle. Hover reveals labels; command palette remains the primary navigation path when collapsed.

---

## 9. Command Palette IA

`Cmd/Ctrl+K` opens a single fuzzy palette (PRD §4.11) with grouped results:

| Group | Sources | Examples |
|---|---|---|
| **Navigate** | static routes | "Dashboard", "Roadmap", "Settings → Members" |
| **Issues** | issue titles + IDs | "PLT-142 Provision staging DB" |
| **Projects** | project names | "Auth Migration" |
| **Cycles** | cycle names/numbers | "Cycle 4" |
| **People** | workspace members | "@diego" |
| **Teams** | teams | "Platform" |
| **Views (Lenses)** | saved lenses | "My active bugs" |
| **Actions** | contextual verbs | "Create issue" (`C`), "Start cycle", "Invite member", "Toggle theme" |

### 9.1 Keyboard navigation map (primary)

| Shortcut | Action |
|---|---|
| `Cmd/Ctrl+K` | Open command palette |
| `C` | Quick-create issue |
| `G` then `D/I/M/R/P/C` | Go to Dashboard/Inbox/My-issues/Roadmap/Projects/Cycles |
| `T` then `N` | New team |
| `A` | Assign (on issue) |
| `Shift+S` | Status menu (on issue) |
| `Cmd/Ctrl+Enter` | Mark done (on issue) |
| `?` | Shortcut overlay |
| `[` / `]` | Collapse/expand sidebar |
| `/` | Focus the issues filter bar |

---

## 10. Feature → Route Mapping

Cross-reference to `PRD.md` feature codes.

| Feature (PRD) | Primary route(s) | Flow (USER-FLOWS) |
|---|---|---|
| `F-WS` Workspace | `/auth/register` → `/[ws]/dashboard` | F1, F2 |
| `F-ONBOARD` Onboarding | `/[ws]/onboarding` (modal flow) | F3 |
| `F-TEAM` Teams | `/[ws]/teams`, `/[ws]/teams/[teamKey]` | F4 |
| `F-ISSUE` Issues | `/[ws]/issues`, `/[ws]/issues/[issueId]` | F6, F7, F8, F9 |
| `F-PROJ`/`F-MILE` Projects | `/[ws]/projects`, `/[ws]/projects/[projectId]` | F12 |
| `F-CYCLE` Cycles/Flow | `/[ws]/cycles`, `/[ws]/cycles/[cycleId]` | F11 |
| `F-ROAD` Roadmap | `/[ws]/roadmap`, `/shared/[token]` | F12 |
| `F-META` Metadata | embedded in issue UI + `/[ws]/settings/labels`, `/[ws]/teams/[k]/settings/labels` | F6 |
| `F-WF` Workflows | `/[ws]/teams/[teamKey]/settings/workflow` | F13 |
| `F-COMMENT`/`F-ACTIVITY` | `/[ws]/issues/[issueId]` | F10 |
| `F-NOTIF` Notifications | `/[ws]/inbox`, `/account/notifications` | — |
| `F-SEARCH`/`F-FILTER` | command palette + `/[ws]/issues` filter bar | F14 |
| `F-VIEWS` Views/Lenses | `/[ws]/views`, `/[ws]/views/[lensId]` | F14 |
| `F-KB` Shortcuts | global + `/account/shortcuts` | — |
| `F-INT` Integrations | `/[ws]/settings/integrations` | — |
| `F-ADMIN` Admin | `/[ws]/settings/*` | F5 |
| `F-ROLES` Roles | `/[ws]/settings/members` + role-gated route guards | — |
| `F-HEALTH` Team Health | `/[ws]/dashboard` panel + cycle detail | — |

---

## 11. Empty, Loading & Error States

Each route must define the three states (PRD §8.6, §13):

| Route | Empty | Loading | Error |
|---|---|---|---|
| `/dashboard` | "Create your first issue" CTA | skeleton cards | error boundary + retry |
| `/issues` | friendly empty + "Create issue" + "import" hint | row skeletons | list error + retry |
| `/issues/[id]` | "Issue not found / no access" | detail skeleton | boundary + "go back" |
| `/projects` | "No projects yet — create one" | card skeletons | retry |
| `/roadmap` | "Add dated issues/milestones to see them here" | timeline skeleton | retry |
| `/cycles` | "No cycles — start your first" | skeleton | retry |
| `/inbox` | "You're all caught up" | feed skeleton | retry |
| `/views` | "No saved lenses — save one from Issues" | skeleton | retry |
| `/settings/members` | "Invite your first teammate" | table skeleton | retry |

### Route guards & 403/404

- **Slug not found** → `/[workspaceSlug]/[…not-found]` (workspace-scoped 404).
- **No access to team/project (Guest)** → friendly 403 page with "Request access" CTA (USER-FLOWS E6).
- **Slug exists but user not a member** → redirect to `/unauthorized` (existing repo pattern) or an interstitial to request access.

---

## 12. Co-location & File Conventions

Aligned with `AGENTS.md` and the existing repo layout:

### 12.1 Per-route file layout

```
[route]/
├─ page.tsx              # Server Component; composes _components; keeps thin
├─ layout.tsx            # optional; only when the route needs a nested shell
├─ loading.tsx           # route-level loading skeleton
├─ error.tsx             # route-level error boundary (client component)
├─ not-found.tsx         # optional; route-specific 404
└─ _components/          # screen-specific components (Client Components as needed)
   ├─ some-widget.tsx
   └─ some-widget-columns.tsx   # collocated table column defs, etc.
```

### 12.2 Where shared code lives

| Type | Location |
|---|---|
| Workspace-shell shared widgets (sidebar, topbar) | `src/app/(main)/[workspaceSlug]/_components/` |
| Cross-route shared app components | `src/components/` |
| Local shadcn primitives (do **not** modify) | `src/components/ui/` |
| Hooks / utils | `src/hooks/`, `src/lib/` |
| Navigation config (sidebar items) | `src/navigation/sidebar/sidebar-items.ts` |
| Theme presets | `src/styles/presets/` |

### 12.3 Naming

- Components: `kebab-case.tsx` files, `PascalCase` exports.
- Route segments: `kebab-case`; dynamic params use `[param]`.
- Query-param parsing centralized in `src/lib/query/` (typed encoders/decoders for §6 vocabulary).

---

## Appendix A — Quick-Reference URL Cheat Sheet

```
# Personal
/[ws]/dashboard                                   # Today + Team Health
/[ws]/inbox                                       # Notifications
/[ws]/my-issues                                   # Assigned / created by me

# Issues
/[ws]/issues                                      # Cross-team browser
/[ws]/issues?team=PLT&view=board&assignee=@me     # Filtered board
/[ws]/issues/PLT-142                              # Detail

# Projects & Roadmap
/[ws]/projects
/[ws]/projects/auth-migration
/[ws]/roadmap
/shared/<token>                                   # Public read-only

# Cycles
/[ws]/cycles
/[ws]/cycles/4                                    # Cycle 4 detail

# Teams
/[ws]/teams
/[ws]/teams/PLT                                   # Team landing
/[ws]/teams/PLT/settings/workflow                 # Workflow builder

# Views / Lenses
/[ws]/views
/[ws]/views/my-active-bugs

# Workspace settings
/[ws]/settings/members
/[ws]/settings/integrations
/[ws]/settings/billing
/[ws]/settings/audit-log

# Account (cross-workspace)
/account/profile
/account/notifications
/account/appearance
/account/shortcuts
```

---

*End of Information Architecture.*
