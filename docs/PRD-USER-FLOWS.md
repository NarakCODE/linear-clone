# User Flow Specification & Journeys (PRD)

**Product:** Tempo
**Document:** User Flow Specification (companion to `PRD.md`)
**Version:** 1.0
**Status:** Draft for review
**Owner:** Product / UX
**Last Updated:** 2026-07-09

> This document converts the feature requirements in [`PRD.md`](./PRD.md) into **executable user flows** and **real, narrative user journeys** that a design and engineering team can implement directly.
>
> **AI constraint (unchanged):** No AI features appear in any flow. All journeys are deterministic and implementable on the MVP stack.

---

## Table of Contents

1. [Purpose & How to Read This Document](#1-purpose--how-to-read-this-document)
2. [Conventions & Flow Format](#2-conventions--flow-format)
3. [Journey Index](#3-journey-index)
4. [Part A — Real User Journeys (Narrative)](#part-a--real-user-journeys-narrative)
   - [Journey 1: First-Run Lifecycle (the full chain)](#journey-1-first-run-lifecycle-the-full-chain)
   - [Journey 2: Daily Issue Triaging](#journey-2-daily-issue-triaging)
   - [Journey 3: Planning a Cycle (Sprint)](#journey-3-planning-a-cycle-sprint)
   - [Journey 4: Planning a Project & Roadmap](#journey-4-planning-a-project--roadmap)
   - [Journey 5: Cross-Team Collaboration & Notifications](#journey-5-cross-team-collaboration--notifications)
   - [Journey 6: Search, Filter & Saved Lenses](#journey-6-search-filter--saved-lenses)
   - [Journey 7: Admin — Inviting & Managing Members](#journey-7-admin--inviting--managing-members)
   - [Journey 8: Guest Collaboration (Scoped Access)](#journey-8-guest-collaboration-scoped-access)
5. [Part B — Formal Flow Specifications](#part-b--formal-flow-specifications)
   - [F1 Signup](#f1-signup)
   - [F2 Create Workspace](#f2-create-workspace)
   - [F3 Onboarding Wizard](#f3-onboarding-wizard)
   - [F4 Create Team](#f4-create-team)
   - [F5 Invite Members](#f5-invite-members)
   - [F6 Create Issue](#f6-create-issue)
   - [F7 Assign Issue](#f7-assign-issue)
   - [F8 Move Status (Workflow Transition)](#f8-move-status-workflow-transition)
   - [F9 Complete Issue](#f9-complete-issue)
   - [F10 Comment & Mention](#f10-comment--mention)
   - [F11 Plan Cycle](#f11-plan-cycle)
   - [F12 Create Project & Milestone](#f12-create-project--milestone)
   - [F13 Configure Custom Workflow](#f13-configure-custom-workflow)
   - [F14 Save & Share Lens](#f14-save--share-lens)
6. [Part C — State Diagrams](#part-c--state-diagrams)
7. [Part D — Edge Cases & Error States](#part-d--edge-cases--error-states)
8. [Acceptance Criteria for Flows](#acceptance-criteria-for-flows)

---

## 1. Purpose & How to Read This Document

This document serves two audiences:

1. **Designers** — read **Part A (Real User Journeys)** to understand the lived experience, screen-by-screen, with realistic data, inputs, and emotions.
2. **Engineers** — read **Part B (Formal Flow Specifications)** for step-level contracts: preconditions, system responses, data mutations, success criteria, and failure paths.

The two parts are intentionally redundant: the narrative communicates *what good feels like*; the spec communicates *what must be true*.

**Relationship to the parent PRD:** Every flow references the feature codes (`F-WS`, `F-ISSUE`, etc.) and functional requirements (`FR-*`) defined in `PRD.md`. Acceptance criteria here complement (not replace) the parent PRD's §17.

---

## 2. Conventions & Flow Format

### 2.1 Flow Card Anatomy

Each formal flow (Part B) uses this structure:

```
ID:        F<n>
Name:      <human name>
Actor:     <persona + role>
Feature:   <F-CODE from PRD.md>
Trigger:   <how the flow starts>
Preconditions: <what must be true before entry>
Steps:     ordered list of { User action | System response | Data change | UI state }
Success:   <postconditions / acceptance>
Alternate: <valid non-happy paths>
Errors:    <failure paths and recovery>
```

### 2.2 Notation

- **UI state** — describes what the user sees at that step (screen / modal / toast).
- **Data change** — what is persisted to the database (entity + field).
- **Optimistic** — UI updates immediately; reconciled on server confirmation.
- `Cmd/Ctrl+K` — keyboard shortcut (platform-adaptive).
- `@mention`, `#label`, `TMP-12` — in-product tokens.
- **RLS** — row-level security scoped by `workspaceId`.

### 2.3 Latency Budgets (from PRD §8.1)

| Interaction | Target |
|---|---|
| Optimistic field change (status/assign/priority) | < 200 ms perceived |
| Issue create (full page nav) | < 400 ms |
| Search results | < 300 ms |
| Page load (LCP) | < 2.5 s |

---

## 3. Journey Index

| # | Journey | Persona | Primary Flows |
|---|---|---|---|
| 1 | First-Run Lifecycle | Maya (Staff Eng) | F1→F9 (full chain) |
| 2 | Daily Issue Triaging | Priya (EM) | F6, F7, F8, F10 |
| 3 | Planning a Cycle | Diego (PM) | F11, F12 |
| 4 | Planning a Project & Roadmap | Diego (PM) | F12, F14 |
| 5 | Cross-Team Collaboration | Aisha (Designer) | F5, F6, F10 |
| 6 | Search, Filter & Lenses | Maya | F14 |
| 7 | Admin — Inviting & Managing | Sven (Ops Lead) | F5, F13 |
| 8 | Guest Collaboration | External contractor | F6 (scoped), F8 (scoped) |

---

# Part A — Real User Journeys (Narrative)

## Journey 1: First-Run Lifecycle (the full chain)

> **The canonical end-to-end journey.** This is the example chain from the brief, fully realized:
> **Signup → Create Workspace → Onboarding → Create Team → Invite Members → Create Issue → Assign Issue → Move Status → Complete Issue.**

**Persona:** Maya — a staff engineer starting Tempo for her 8-person startup, "Northwind Labs."

### Step 0 — Discovery
Maya lands on `tempo.app` from a peer's recommendation. The hero reads *"Calm velocity for fast teams."* She clicks **Get started — free**.

### Step 1 — Signup (`F1`)
- **Screen:** Signup form. Options: **Continue with Google**, **Continue with GitHub**, or **email + password**.
- Maya picks **Continue with GitHub** (she's an engineer; one fewer password).
- **System:** OAuth redirect → returns with verified email `maya@northwindlabs.io`.
- **Data:** `User` row created (`status: active`, `locale: en`).
- **UI:** Redirects to the **Create Workspace** step. No separate email verification needed (SSO verified).

> ⏱️ Elapsed since landing: ~20 seconds.

### Step 2 — Create Workspace (`F2`)
- **Screen:** "Name your workspace."
- Maya types **Northwind Labs**. The slug auto-suggests `northwind-labs` and shows a live preview chip: `northwind-labs.tempo.app`.
- She picks an accent color from the theme-token swatches (selects a calm teal).
- Clicks **Create workspace**.
- **System:** Slug uniqueness check passes → `Workspace` created (`plan: free`, `issueSeq: 0`). Maya becomes `Owner` via `WorkspaceMembership`.
- **UI:** Optimistic transition into the **onboarding wizard**.

> ⏱️ Elapsed: ~35 seconds.

### Step 3 — Onboarding Wizard (`F3`)
- **Screen:** "What's your role?" — chips: **Engineer / Designer / Product / Operations**.
- Maya selects **Engineer**.
- **Screen:** "How does your team plan work?" — **Cycles (sprints)** vs **Flow (continuous)**, with a one-line explainer each.
- Maya picks **Cycles** (2-week cadence, starts Monday).
- **System:** Seeds a starter template scoped to "Engineer + Cycles": default labels (`type:bug`, `type:feature`, `area:core`), a sample project *"Set up your workspace"*, and a 3-item guided tour queue.
- **UI:** Lands on the **dashboard** with a confetti-free welcome banner and a single highlighted CTA: **Create your first team**.

> ⏱️ Elapsed: ~50 seconds. Maya has not yet created an issue — she's one click away.

### Step 4 — Create Team (`F4`)
- Maya clicks **Create your first team** (or presses `T` then `N`).
- **Screen:** Team create sheet.
  - Name: **Platform**
  - Key: **PLT** (auto-derived, editable; live preview shows issues will look like `PLT-1`)
  - Planning mode: **Cycles** (inherited from wizard; changeable)
  - Workflow: **Default engineering** (`Backlog → In Progress → In Review → Done`)
- Clicks **Create team**.
- **System:**
  - `Team` created, `Workflow` + ordered `Status` rows created.
  - `TeamMembership` (Maya, `lead`).
  - First `Cycle` auto-drafted (`status: future`, next Monday → +2 weeks).
- **UI:** Sidebar gains a **Platform** section with In Progress, Backlog, Projects, Cycles. Issue counter reads `0`.

> ⏱️ Elapsed: ~70 seconds.

### Step 5 — Invite Members (`F5`)
- The dashboard surfaces an inline nudge: *"Invite your team to Platform — 0 members."*
- Maya clicks **Invite**.
- **Screen:** Invite sheet. She pastes 3 emails: `diego@…`, `aisha@…`, `sven@…`.
  - Role per invite: **Member** (default).
  - Team: **Platform** (pre-selected).
- Clicks **Send invites**.
- **System:** 3 `WorkspaceMembership` rows in `invited` state + invite tokens; emails dispatched. Audit log entry recorded.
- **UI:** Toast: *"3 invites sent."* Members panel shows 3 pending.

> ⏱️ Elapsed: ~85 seconds.

### Step 6 — Create Issue (`F6`)
- Maya presses `C` (quick-create).
- **Screen:** Compact create popover centered on screen.
- She types the title: **"Provision staging DB"**.
- Inline tokens (no mouse needed):
  - `@diego` → assignee chip (pending — Diego hasn't accepted yet; still assignable).
  - `#type:feature` → label chip.
  - `!high` → priority High.
  - `P Set up your workspace` → attaches to starter project.
- Presses **Enter**.
- **System:**
  - `issueSeq` incremented → `1`.
  - `Issue` created: `PLT-1`, status `Backlog`, assignee `diego@`, priority `high`, label `type:feature`, project starter.
  - `Activity` (`created`) logged; `Notification` queued for Diego.
- **UI:** Popover closes with a micro-animation; a toast links to **PLT-1**. List view shows the new card at top.

> ⏱️ Elapsed: ~95 seconds. **The "first issue within 60s" bar was cleared at signup+onboarding; the full lifecycle completes in ~95s.**

### Step 7 — Assign Issue (`F7`)
- Maya opens `PLT-1` (clicks the toast, or `Cmd/Ctrl+K` → "PLT-1" → Enter).
- **Screen:** Issue detail. Right panel shows **Assignee: Diego** (already set via token).
- She adds a **collaborator**: clicks + next to Assignee → picks herself (Maya) as a second collaborator.
- **System:** Collaborator relationship added; `Activity` (`collaborator_added`) logged.
- **UI:** Avatars stack in the panel.

### Step 8 — Move Status (`F8`)
- Later, Diego has accepted his invite and is working on `PLT-1`.
- **Diego's POV:** From the board, he drags `PLT-1` from **Backlog** → **In Progress**.
  - **Workflow rule fires** (non-AI): "On enter *In Progress* → set started-at, notify assigner."
- **System:**
  - `statusId` updated; `startedAt` set.
  - `Activity` (`status_changed` Backlog→In Progress).
  - `Notification` to Maya ("Diego started PLT-1").
- **UI (Diego):** Card animates into the new column; WIP indicator on *In Progress* updates.
- **UI (Maya):** In-app bell badge increments.

### Step 9 — Complete Issue (`F9`)
- Diego finishes. He opens `PLT-1`, adds a closing comment: *"Staging DB live at `staging-db.northwindlabs.io`."*
- He moves status → **Done** (drag, or `Cmd/Ctrl+Enter` with status picker, or `Shift+S` then `Done`).
- **System:**
  - `statusId` → Done; `completedAt` set.
  - `Activity` entries (`comment_added`, `status_changed`→Done).
  - Cycle scope recalculated (if `PLT-1` was in the active cycle, completion % rises).
  - `Notification` to Maya and collaborators.
- **UI:** Card moves to **Done** column with a strikethrough title and check icon. Project progress bar increments.

### Journey 1 — Outcome
Maya has, in a single sitting, gone from **never having used Tempo → running a workspace with a team, invited colleagues, created and assigned real work, and seen it through to completion.** The product demonstrated "calm velocity" throughout: keyboard-first, optimistic, no modals for routine work.

---

## Journey 2: Daily Issue Triaging

**Persona:** Priya — Engineering Manager, mornings.

1. Opens Tempo → lands on **Today** view: "Assigned to me", "Due this week", "Mentions", "Active cycle".
2. Sees 3 new mentions on issues she follows. Clicks the bell → reviews each inline.
3. Uses `Cmd/Ctrl+K` → types `@me priority:high` → gets her high-priority issues.
4. Multi-selects 2 stale issues (`Shift+click`) → bulk-assigns to herself → moves to **In Progress**.
5. Spots a `type:bug` that's actually a duplicate → opens it → links "duplicate of `PLT-14`" → status auto-moves to **Canceled** (workflow rule).
6. **Team Health** panel shows WIP imbalance: she's carrying 6 in-progress (limit 4) → she unassigns one back to backlog.

**Flows touched:** F6, F7, F8, F9, F10, F14.

---

## Journey 3: Planning a Cycle (Sprint)

**Persona:** Diego — PM, planning Monday.

1. Navigates: **Platform → Cycles → Start new cycle**.
2. Dates auto-suggest (Mon → +2 weeks). Diego confirms → cycle **"Cycle 4"** created (`status: active`).
3. Opens **Backlog** view; drags 12 issues into **Cycle 4** scope (or multi-select → "Add to cycle").
4. Reviews the **Cycle dashboard**: total estimate 34 pts, per-assignee load balanced (Maya 8, Diego 10, Aisha 6, Sven 10).
5. Notices Sven is over-loaded → rebalances by reassigning 2 issues to Aisha.
6. Posts a comment in the cycle's header note: *"Scope locked. Let's go."*
7. At cycle end → dashboard shows **carry-over: 3 issues** → Diego moves them into **Cycle 5** with one action.

**Flows touched:** F11, F6, F7, F12.

---

## Journey 4: Planning a Project & Roadmap

**Persona:** Diego.

1. **Platform → Projects → New project**: *"Auth Migration"*, lead **Maya**, target date **6 weeks out**, status **Active**.
2. Adds 3 milestones: *Audit (wk 1)*, *Implement (wk 3)*, *Rollout (wk 6)*.
3. Creates/issues pulled into the project; estimates set.
4. Switches to **Roadmap** view → zoom **Month** → drags milestone bars to align with dates.
5. Clicks **Share → Read-only link** → sends to an exec stakeholder.
6. Exec opens the link (no account needed) → sees an interactive, non-editable roadmap.

**Flows touched:** F12, F14.

---

## Journey 5: Cross-Team Collaboration & Notifications

**Persona:** Aisha — Designer.

1. Reviews a Figma mock; files feedback as an issue in the **Design** team: `DES-22`, attaches a Figma link → auto-embeds preview.
2. Mentions `@maya` in the description: *"Can we confirm the spacing on the nav?"*
3. Maya gets an in-app + email notification; opens `DES-22`, replies, sets status **In Review**.
4. Aisha subscribes to `DES-22` for future changes.
5. GitHub integration: Maya links PR `#482` → on merge, `DES-22` auto-closes (integration rule).

**Flows touched:** F5, F6, F10, F8.

---

## Journey 6: Search, Filter & Saved Lenses

**Persona:** Maya.

1. `Cmd/Ctrl+K` → types *"auth"* → ranked results: issues, projects, people.
2. Wants a reusable view: opens **Platform → Issues** → builds a filter:
   `status = In Progress AND assignee = @me AND label = type:bug AND created in last 14 days`
3. Groups by **Priority**, sorts by **Due date**.
4. **Save as lens** → names it *"My active bugs"* → marks **share with team**.
5. The lens appears in the sidebar under **Views**; teammates can click it.

**Flows touched:** F14.

---

## Journey 7: Admin — Inviting & Managing Members

**Persona:** Sven — Ops Lead, Admin.

1. **Settings → Members**. Sees 4 active, 2 pending.
2. Suspends a former contractor (Guest) → access revoked instantly (sessions invalidated).
3. Promotes Aisha to **Team Lead** on Design (she can now edit that team's workflow).
4. Configures **SSO** (Google Workspace) for the org.
5. Reviews **Audit log**: invite sent, role change, SSO enabled — each with actor + timestamp.
6. Exports workspace data (JSON + Markdown) for a quarterly backup.

**Flows touched:** F5, F13, plus admin functions.

---

## Journey 8: Guest Collaboration (Scoped Access)

**Persona:** External contractor (Guest).

1. Receives invite scoped to a single project *"Vendor Integration"* with role **Guest**.
2. Accepts → lands on a restricted workspace: sidebar shows **only** that project.
3. Creates issues within the project, comments, transitions status — but **cannot** see other teams, members list, or settings.
4. Attempts to navigate to `/teams/platform` → **403 / not authorized** UI (graceful, not a crash).

**Flows touched:** F6, F8 (scoped by permissions).

---

# Part B — Formal Flow Specifications

## F1 Signup

```
ID:          F1
Name:        Signup
Actor:       New user (anonymous)
Feature:     F-WS (PRD §4.1, §7.1)
Trigger:     Click "Get started" on marketing site
Preconditions:
  - User not already authenticated
Steps:
  1. [User] Chooses SSO (Google/GitHub) OR enters email + password.
  2. [System] If email: send verification code; verify before proceeding.
     If SSO: complete OAuth; receive verified email.
  3. [Data] Create User { email, name (from provider or input), status: active, locale }.
  4. [System] Create session (HTTP-only cookie).
  5. [UI] Redirect → F2 (Create Workspace).
Success:
  - User record exists, session active, redirect to workspace creation.
Alternate:
  - Existing email → offer "Log in" instead.
  - SSO email matches existing user → log them in directly.
Errors:
  - OAuth failure → return to signup with error toast; no partial state.
  - Email already in use → "Use login instead" CTA.
```

## F2 Create Workspace

```
ID:          F2
Name:        Create Workspace
Actor:       Authenticated new user
Feature:     F-WS (PRD §7.1)
Trigger:     Post-signup redirect / "New workspace" action
Preconditions:
  - Authenticated session
Steps:
  1. [UI] Show form: workspace name, auto-suggested slug, accent (theme token), optional logo.
  2. [User] Enters name; optionally edits slug and picks accent.
  3. [System] Validate slug uniqueness (case-insensitive, reserved words blocked).
  4. [Data] Create Workspace { slug, name, accent, plan: free, issueSeq: 0 }.
  5. [Data] Create WorkspaceMembership { userId, workspaceId, role: owner }.
  6. [UI] Optimistic redirect → F3 (Onboarding).
Success:
  - Workspace + owner membership persisted; slug reserved.
Alternate:
  - Slug taken → suggest `<slug>-2`; user can override.
Errors:
  - Slug invalid (format/reserved) → inline validation error.
  - Network failure → retry; no workspace created until confirmed.
```

## F3 Onboarding Wizard

```
ID:          F3
Name:        Onboarding Wizard
Actor:       Workspace owner
Feature:     F-ONBOARD (PRD §5.2)
Trigger:     First entry into a new workspace
Preconditions:
  - Workspace exists with 0 teams
Steps:
  1. [UI] Step 1 — role select: Engineer / Designer / Product / Operations.
  2. [User] Selects role.
  3. [UI] Step 2 — planning mode: Cycles / Flow (+ cadence if Cycles).
  4. [User] Selects mode.
  5. [System] Apply role-scoped starter template:
       - default labels (role-appropriate),
       - sample project ("Set up your workspace"),
       - guided-tour queue,
       - default workflow per role.
  6. [Data] Persist template artifacts (labels, project) to workspace.
  7. [UI] Land on dashboard with highlighted CTA → Create first team (F4).
Success:
  - Workspace seeded; owner lands on dashboard with clear next action.
Alternate:
  - User skips wizard → minimal seed (1 default label set); can re-run from Settings.
Errors:
  - None blocking; all steps skippable with safe defaults.
```

## F4 Create Team

```
ID:          F4
Name:        Create Team
Actor:       Workspace owner / admin
Feature:     F-TEAM (PRD §4.2, §7.2)
Trigger:     Sidebar "+ New Team" / onboarding CTA / `T` then `N`
Preconditions:
  - Actor has admin rights in workspace
Steps:
  1. [UI] Open team-create sheet: name, key (prefix), planning mode, workflow template.
  2. [User] Enter name; key auto-derived (unique within workspace); pick mode/template.
  3. [System] Validate key uniqueness + format (2–6 alphanumeric).
  4. [Data] Create Team { workspaceId, name, key, planningMode, cycleCadence }.
  5. [Data] Create Workflow + ordered Status rows (from template).
  6. [Data] Create TeamMembership { userId, teamId, role: lead }.
  7. [Data] If Cycle mode: draft first Cycle { status: future, next start date }.
  8. [UI] Sidebar adds team section; navigate to team landing view.
Success:
  - Team, workflow, membership persisted; key reserved; team visible in sidebar.
Alternate:
  - Choose "custom workflow" → opens F13 after creation.
Errors:
  - Key collision → inline error + suggestion.
  - Permission denied (non-admin member) → action hidden / disabled.
```

## F5 Invite Members

```
ID:          F5
Name:        Invite Members
Actor:       Workspace admin / owner
Feature:     F-ADMIN, F-ROLES (PRD §4.13, §10)
Trigger:     Settings → Members → Invite / dashboard nudge
Preconditions:
  - Actor is admin or owner
Steps:
  1. [UI] Invite sheet: emails (paste/list), role (Admin/Member/Guest), team assignment.
  2. [User] Add emails; choose role; assign to team(s).
  3. [System] Validate email format; de-dupe; check existing members.
  4. [Data] For each: create WorkspaceMembership { status: invited, role }, team memberships if specified, invite token.
  5. [System] Dispatch invite emails (instant) with tokenized accept link.
  6. [Data] Audit log entry { actor, action: invite, targets }.
  7. [UI] Toast "N invites sent"; members panel shows pending rows.
Success:
  - Invitations persisted + emailed; pending members visible.
Alternate:
  - Guest role → must select a project scope (enforced in UI).
  - Resend invite from pending row.
Errors:
  - Already a member → skip + inform.
  - Email bounce → mark invite failed; allow resend.
Acceptance on invitee side:
  - Accept link → F1-style auth → membership.status = active → land in workspace.
```

## F6 Create Issue

```
ID:          F6
Name:        Create Issue
Actor:       Member (or Guest, scoped)
Feature:     F-ISSUE (PRD §4.3, §7.3)
Trigger:     Press `C` / "+" / "New issue" button / quick-create in command palette
Preconditions:
  - Actor is member of at least one team (Guest: member of a scoped project)
Steps:
  1. [UI] Open quick-create popover (or full modal if opened from empty state).
  2. [User] Type title; optional inline tokens:
       @user (assignee), #label, !priority, P project, ~cycle, /due <date>.
  3. [System] Parse tokens live; show chips.
  4. [User] Confirm team (defaults to current team) → Enter to save.
  5. [Data] Atomically:
       - workspace.issueSeq += 1,
       - create Issue { teamId, number, title, statusId: default(Backlog),
         assigneeId?, priority?, dueDate?, createdById },
       - link labels (IssueLabel), project, cycle as provided.
  6. [Data] Activity { type: created }; Notification to assignee if set.
  7. [UI] Optimistic close; toast with link "PLT-<n> created"; list updates.
Success:
  - Issue persisted with unique ID; appears in correct team/project/cycle views.
Alternate:
  - Open advanced editor instead of quick-create (more fields, description).
  - Guest: team select disabled; project locked to scoped project.
Errors:
  - Title empty → save disabled.
  - Optimistic revert if server rejects → restore prior UI + error toast.
  - Permission: cannot assign to user outside workspace → filtered out.
```

## F7 Assign Issue

```
ID:          F7
Name:        Assign Issue
Actor:       Member
Feature:     F-ISSUE, F-META (PRD §7.3, §7.7)
Trigger:     Issue panel "Assignee" field / `A` shortcut / inline @mention on create
Preconditions:
  - Issue exists; actor has edit rights
Steps:
  1. [User] Click assignee field (or `A`) → people picker (workspace members).
  2. [User] Select one primary assignee; optionally add collaborators.
  3. [Data] Update Issue.assigneeId; add collaborator rows.
  4. [Data] Activity { type: assigned, from?, to }.
  5. [System] Notification to new assignee ("You were assigned PLT-n").
  6. [UI] Optimistic avatar update; badge on assignee's "Assigned to me".
Success:
  - Assignee persisted; notified; reflected in all views.
Alternate:
  - Unassign (clear).
  - Bulk assign from list/board multi-select.
Errors:
  - Self-assignment allowed.
  - Assigning a suspended user → not listed.
```

## F8 Move Status (Workflow Transition)

```
ID:          F8
Name:        Move Status / Workflow Transition
Actor:       Member
Feature:     F-ISSUE, F-WF (PRD §4.3, §5.1, §7.3)
Trigger:     Drag card on board / status menu / `Shift+S` / bulk change
Preconditions:
  - Issue exists; target status is a valid transition in the team workflow
Steps:
  1. [User] Initiate move (drag or menu).
  2. [System] Validate transition allowed (workflow rules; WIP limit not exceeded — warn if so).
  3. [Data] Update Issue.statusId; set startedAt (on first enter of a "started" state) or completedAt (on "completed").
  4. [Data] Activity { type: status_changed, from, to }.
  5. [System] Execute non-AI workflow rules bound to target state:
       e.g., notify Slack channel, auto-assign/unassign, set due date, close sub-issues.
  6. [System] Recompute cycle progress if issue is in an active cycle.
  7. [UI] Optimistic card move; WIP indicators update; toast if rule fired.
Success:
  - Status persisted; side-effects executed; related aggregates updated.
Alternate:
  - WIP limit exceeded → confirm dialog "Over WIP limit — proceed?"
  - Bulk transition across selected issues.
Errors:
  - Invalid transition (not in workflow) → action blocked; tooltip explains.
  - Rule execution failure → status still changes; rule retried async; logged.
```

## F9 Complete Issue

```
ID:          F9
Name:        Complete Issue
Actor:       Assignee / member
Feature:     F-ISSUE (PRD §7.3)
Trigger:     Move to a "completed" status / `Cmd/Ctrl+Enter` in detail / "Mark done"
Preconditions:
  - Issue exists; a completed-type status exists in workflow
Steps:
  1. [User] Transition issue to completed status (e.g., Done / Canceled).
  2. [System] F8 executes; additionally:
       - set completedAt,
       - if sub-issues exist and parent rule = "complete when all children done", evaluate.
  3. [Data] Activity { type: status_changed → completed }.
  4. [System] Notifications to creator, assigner, subscribers.
  5. [System] Cycle progress + project progress recomputed; Team Health updated.
  6. [UI] Card shows completed styling (strikethrough, check); progress bars increment.
Success:
  - Issue marked completed with timestamp; downstream aggregates refreshed.
Alternate:
  - Reopen → moves back to an active status; completedAt cleared.
  - Cancel (vs Done) recorded distinctly.
Errors:
  - None blocking; reopen preserves prior history via Activity log.
```

## F10 Comment & Mention

```
ID:          F10
Name:        Comment & Mention
Actor:       Member (or Guest, scoped)
Feature:     F-COMMENT, F-ACTIVITY (PRD §4.8, §7.8)
Trigger:     Comment box on issue detail
Preconditions:
  - Issue exists; actor has view+comment rights
Steps:
  1. [User] Type Markdown; `@user` to mention; `TMP-n` to link issue; paste image/Figma link.
  2. [System] Live preview; autocomplete for mentions/issues; Figma link → embed card.
  3. [User] Submit (Enter or button).
  4. [Data] Create Comment { issueId, authorId, body, parentId? }.
  5. [Data] Activity { type: comment_added }.
  6. [System] Notifications to all mentioned users + subscribers.
  7. [UI] Optimistic append; mentions highlighted; subscribers' bells update.
Success:
  - Comment persisted; notifications sent; thread renders correctly.
Alternate:
  - Reply (threaded via parentId).
  - Edit / delete own comment (soft delete + audit).
Errors:
  - Empty submit disabled.
  - Mention of non-member → filtered out.
```

## F11 Plan Cycle

```
ID:          F11
Name:        Plan / Manage Cycle
Actor:       Team lead / member
Feature:     F-CYCLE (PRD §4.5, §7.5)
Trigger:     Team → Cycles → "Start new cycle" / cycle dashboard
Preconditions:
  - Team in Cycle planning mode; ≤1 active cycle (configurable)
Steps:
  1. [User] Start new cycle → dates auto-suggested from team cadence.
  2. [Data] Create Cycle { teamId, number, startDate, endDate, status: active }.
  3. [User] Scope: drag issues from Backlog into cycle, or multi-select → "Add to cycle".
  4. [Data] Set Issue.cycleId for each.
  5. [System] Recompute cycle scope, estimates, per-assignee load.
  6. [UI] Cycle dashboard renders: scope, completion %, burndown, load, carry-over.
  7. [User] Adjust scope (reassign, remove) until balanced.
  8. At cycle end → "Close cycle" → status: completed; carry-over surfaced → move to next.
Success:
  - Cycle lifecycle operable end-to-end; progress + health accurate.
Alternate:
  - Switch to Flow mode (team setting) → cycles archived, Flow stream active.
Errors:
  - Starting a 2nd active cycle when not allowed → blocked.
```

## F12 Create Project & Milestone

```
ID:          F12
Name:        Create Project & Milestone
Actor:       Member / lead
Feature:     F-PROJ, F-MILE, F-ROAD (PRD §4.4, §4.6, §7.4, §7.6)
Trigger:     Projects → "New project"
Preconditions:
  - Actor is team member
Steps:
  1. [User] Create project: name, description, status, lead, start/target dates.
  2. [Data] Create Project { teamId, name, status, leadId, dates }.
  3. [User] Add milestones: name, date.
  4. [Data] Create Milestone rows.
  5. [User] Add issues (create new or pull from backlog); set estimates.
  6. [System] Compute project progress = completed/total (weighted by estimate).
  7. [UI] Project page + Roadmap render; milestones appear on timeline.
  8. [User] Drag bars on roadmap to reschedule → optimistic date updates.
  9. [User] Share → generate read-only tokenized link.
Success:
  - Project + milestones + issues linked; roadmap interactive; share link works.
Alternate:
  - Multi-team project (issues from several teams under one project).
Errors:
  - Milestone date outside project range → warning (allow override).
```

## F13 Configure Custom Workflow

```
ID:          F13
Name:        Configure Custom Workflow
Actor:       Team lead / admin
Feature:     F-WF (PRD §5.1)
Trigger:     Team Settings → Workflow
Preconditions:
  - Actor is team lead or workspace admin
Steps:
  1. [UI] Visual workflow editor: ordered status list with add/reorder/rename.
  2. [User] Define states { name, type (backlog/started/completed/canceled), color (token), wipLimit? }.
  3. [User] Define transition rules (non-AI):
       "On enter <state> → <action>": notify channel, set field, assign/unassign, close sub-issues.
  4. [System] Validate: at least one backlog + one completed state; no orphan transitions.
  5. [Data] Update Workflow + Status rows (versioned; existing issues remapped safely).
  6. [UI] Board columns update to reflect new workflow.
Success:
  - Custom workflow live; existing issues mapped; rules fire on transitions.
Alternate:
  - Clone a template workflow as a starting point.
Errors:
  - Removing a status that has issues → require reassignment first (guided).
```

## F14 Save & Share Lens

```
ID:          F14
Name:        Save & Share Lens (saved filter view)
Actor:       Member
Feature:     F-SEARCH, F-FILTER, F-VIEWS (PRD §4.10, §5.4, §5.5, §7.10)
Trigger:     Any list/board view with active filters → "Save as lens"
Preconditions:
  - Actor is team member
Steps:
  1. [User] Build filter (AND/OR groups, relative dates, @me / @current-cycle tokens).
  2. [User] Set grouping + sort + view type (board/list/spreadsheet/timeline).
  3. [User] "Save as lens" → name + scope (personal / team).
  4. [Data] Persist Lens { ownerId/teamId, filters, grouping, sort, view }.
  5. [UI] Lens appears under Views in sidebar; shareable URL encodes full state.
  6. [Recipient] Opens lens URL → identical filter/view renders (read-only definition).
Success:
  - Lens saved + shareable; opens identically for others with access.
Alternate:
  - Duplicate / edit / delete lens.
Errors:
  - Invalid filter combination → preview shows empty state (allowed).
```

---

# Part C — State Diagrams

## C1 Issue Lifecycle (default engineering workflow)

```
                 ┌──────────┐
   create  ───▶  │ Backlog  │
                 └────┬─────┘
                      │ assign + start
                      ▼
                 ┌──────────────┐
                 │ In Progress  │◀──┐ reopen
                 └────┬─────────┘   │
                      │ ready       │
                      ▼             │
                 ┌──────────────┐   │
                 │  In Review   │───┘
                 └────┬─────────┘
                      │ approved
                      ▼
                 ┌──────────┐
                 │   Done   │   (completedAt set)
                 └──────────┘

   any ──▶ Canceled  (duplicate / wontfix)   (completedAt set, distinct type)
```

## C2 Cycle Lifecycle

```
   future ──start──▶ active ──close──▶ completed
                          │
                          └── carry-over issues ──▶ next cycle (future/active)
```

## C3 Membership Lifecycle

```
   invited ──accept──▶ active
                │
                ├── suspend ──▶ suspended ──reinstate──▶ active
                └── remove   ──▶ removed (soft; audit logged)
```

## C4 Project Lifecycle

```
   planned ──▶ active ──▶ completed
                 │  ▲
                 ├──▶ paused ──▶ active
                 └──▶ canceled
```

---

# Part D — Edge Cases & Error States

| # | Scenario | Expected Behavior |
|---|---|---|
| E1 | Optimistic update fails (network/server) | Revert UI to prior state; toast "Couldn't save — retry"; preserve user input. |
| E2 | Two users edit same field concurrently | Last-write-wins per discrete field; activity log records both; no silent loss. |
| E3 | WIP limit exceeded on drag | Confirm dialog: "Column at WIP limit — move anyway?" (allowed with warning). |
| E4 | Removing a status that has issues | Force reassignment flow; cannot delete until issues mapped. |
| E5 | Invite to already-member email | Skip + inform; no duplicate membership. |
| E6 | Guest attempts team-wide URL | Graceful 403 page; no data exposure; CTA to request access. |
| E7 | Slug/key collision on rename | Inline error + suggestion; original preserved. |
| E8 | Bulk action on mixed-permission selection | Apply only where permitted; report count skipped. |
| E9 | Deleted user's assigned issues | Issues show "unassigned"; activity retains historical name. |
| E10 | Cycle spans team mode switch to Flow | Cycle archived (read-only); issues retain cycleId for history. |
| E11 | Realtime layer down | Polling fallback; stale indicator ("syncing…"); no data loss. |
| E12 | Search on empty workspace | Friendly empty state with CTA to create first issue. |

---

# Acceptance Criteria for Flows

These complement PRD §17. Each journey/flow must pass before launch.

### End-to-End (Journey 1)
- **ACF-1** A first-time user can complete **Signup → Workspace → Team → Invite → Create Issue → Assign → Move Status → Complete** within **3 minutes** unassisted (verified with ≥ 5 first-time users).
- **ACF-2** Each transition in the chain persists correctly and appears in the **Activity log** with actor + timestamp.
- **ACF-3** Notifications fire at: assignment, status change, mention, completion.

### Per-Flow
- **ACF-4 (F1–F3)** Signup→Workspace→Onboarding completes with a seeded workspace; time-to-first-issue CTA visible on dashboard.
- **ACF-5 (F4)** Team creation reserves a unique key and seeds a workflow + first cycle (Cycle mode).
- **ACF-6 (F5)** Invites send, are emailable, and accept-link activates membership with correct role + team scope.
- **ACF-7 (F6)** Quick-create parses all inline tokens (`@`, `#`, `!`, `P`, `~`, `/due`) and persists them.
- **ACF-8 (F7)** Assignment notifies the assignee and updates the "Assigned to me" view within the latency budget.
- **ACF-9 (F8)** Status move executes bound workflow rules (non-AI) and respects WIP-limit confirmation.
- **ACF-10 (F9)** Completion sets `completedAt`, recomputes cycle/project progress, and notifies subscribers.
- **ACF-11 (F10)** Comments support Markdown, mentions, issue links, and Figma embed; threading works.
- **ACF-12 (F11)** Cycle can be started, scoped, balanced, and closed; carry-over moves to next cycle.
- **ACF-13 (F12)** Project + milestones render on roadmap; drag reschedules; read-only share link works for non-members.
- **ACF-14 (F13)** Custom workflow edits apply live; existing issues remap safely; rules fire on transitions.
- **ACF-15 (F14)** Saved lens reproduces identical filter+view for another user via share URL.

### Resilience
- **ACF-16** All edge cases E1–E12 handled gracefully (no unhandled crashes; no data corruption).
- **ACF-17** Optimistic updates roll back cleanly on failure; user input never silently lost.
- **ACF-18** All flows operable by keyboard alone (mouse-free parity).

---

*End of User Flow Specification.*
