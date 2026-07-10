-- ============================================================================
-- Tempo — Database Design (PostgreSQL / Supabase)
-- Version: 1.0
-- Date: 2026-07-09
-- ============================================================================
--
-- Generated from PRD §9 and PRD-USER-FLOWS §C (State Diagrams).
-- RLS: every table is workspace-scoped via workspace_id where applicable.
-- UUIDs are used for all primary keys; timestamptz for all timestamps.
-- Counters use BIGINT; sequences are handled in application code with atomic
-- UPDATE (workspace.issue_seq += 1 RETURNING) or DB sequences where noted.
--
-- ============================================================================
-- Extensions
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. Enums
-- ============================================================================

CREATE TYPE user_status         AS ENUM ('active',        'suspended');
CREATE TYPE workspace_plan      AS ENUM ('free',          'pro',          'enterprise');
CREATE TYPE workspace_role      AS ENUM ('owner',         'admin',        'member',      'guest');
CREATE TYPE team_role           AS ENUM ('lead',          'member');
CREATE TYPE planning_mode       AS ENUM ('cycle',         'flow');
CREATE TYPE status_category     AS ENUM ('backlog',       'started',      'completed',   'canceled');
CREATE TYPE issue_priority      AS ENUM ('urgent',        'high',         'medium',      'low',     'none');
CREATE TYPE project_status      AS ENUM ('planned',       'active',       'paused',      'completed','canceled');
CREATE TYPE milestone_status    AS ENUM ('planned',       'reached');
CREATE TYPE cycle_status        AS ENUM ('future',        'active',       'completed');
CREATE TYPE issue_relation_type AS ENUM ('blocks',        'blocked_by',   'relates_to',  'duplicate_of');
CREATE TYPE notification_type   AS ENUM (
  'mention',
  'assigned',
  'subscribed_change',
  'due_reminder',
  'cycle_event'
);
CREATE TYPE integration_type    AS ENUM ('github', 'gitlab', 'bitbucket', 'slack', 'discord', 'figma', 'ical', 'webhook');
CREATE TYPE activity_type       AS ENUM (
  'created',
  'status_changed',
  'assigned',
  'unassigned',
  'priority_changed',
  'labeled',
  'unlabeled',
  'project_changed',
  'cycle_changed',
  'milestone_changed',
  'due_date_changed',
  'estimate_changed',
  'comment_added',
  'collaborator_added',
  'collaborator_removed',
  'relation_added',
  'relation_removed',
  'sub_issue_added',
  'sub_issue_removed',
  'commented',
  'deleted',
  'restored',
  'archived',
  'unarchived'
);
CREATE TYPE membership_status   AS ENUM ('invited',       'active',       'suspended',   'removed');
CREATE TYPE audit_action        AS ENUM (
  'workspace_created',
  'workspace_deleted',
  'member_invited',
  'member_removed',
  'role_changed',
  'sso_configured',
  'integration_configured',
  'billing_updated',
  'data_exported',
  'team_created',
  'team_deleted',
  'workflow_modified',
  'branding_updated'
);

-- ============================================================================
-- 2. Core Tables
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 2.1 users
-- ---------------------------------------------------------------------------
-- Global user record. One user can belong to many workspaces via
-- workspace_members. Authentication is handled by Supabase Auth (or custom).
-- The id column is expected to match the auth.users.id.
-- ---------------------------------------------------------------------------

CREATE TABLE users (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  email       TEXT        NOT NULL UNIQUE,
  name        TEXT        NOT NULL,
  avatar_url  TEXT,
  locale      TEXT        NOT NULL DEFAULT 'en',
  status      user_status NOT NULL DEFAULT 'active',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_users_status ON users (status);

-- Supabase RLS: users own their own row (handled by `auth.uid()` policy)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 2.2 workspaces
-- ---------------------------------------------------------------------------
-- Top-level tenant. slug must be globally unique (used for subdomain routing).
-- issue_seq is an atomic counter for human-readable issue IDs (TMP-<n>).
-- ---------------------------------------------------------------------------

CREATE TABLE workspaces (
  id          UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug        TEXT            NOT NULL UNIQUE,
  name        TEXT            NOT NULL,
  logo_url    TEXT,
  accent      TEXT            NOT NULL DEFAULT 'blue',
  plan        workspace_plan  NOT NULL DEFAULT 'free',
  issue_seq   BIGINT          NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ     NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ     NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ              -- soft-delete with 30-day recovery
);

CREATE INDEX idx_workspaces_slug ON workspaces (slug);

ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 2.3 workspace_members
-- ---------------------------------------------------------------------------
-- Many-to-many join between users and workspaces with a role.
-- A user can belong to multiple workspaces with potentially different roles.
-- ---------------------------------------------------------------------------

CREATE TABLE workspace_members (
  id            UUID              PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id  UUID              NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  user_id       UUID              NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role          workspace_role    NOT NULL DEFAULT 'member',
  status        membership_status NOT NULL DEFAULT 'invited',
  joined_at     TIMESTAMPTZ       NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, user_id)
);

CREATE INDEX idx_wm_workspace ON workspace_members (workspace_id);
CREATE INDEX idx_wm_user ON workspace_members (user_id);
CREATE INDEX idx_wm_status ON workspace_members (status);

ALTER TABLE workspace_members ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 2.4 teams
-- ---------------------------------------------------------------------------
-- A workspace can have multiple teams. Each team has a unique key prefix
-- within its workspace used for issue IDs (e.g., TMP-<n>).
-- Each team chooses a planning mode: cycle (sprints) or flow (continuous).
-- ---------------------------------------------------------------------------

CREATE TABLE teams (
  id             UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id   UUID          NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name           TEXT          NOT NULL,
  key            TEXT          NOT NULL,               -- 2–6 uppercase alphanumeric
  planning_mode  planning_mode NOT NULL DEFAULT 'cycle',
  cycle_cadence  JSONB         NOT NULL DEFAULT '{"intervalWeeks": 2, "startDay": "monday"}',
  created_at     TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ   NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, key)
);

CREATE INDEX idx_teams_workspace ON teams (workspace_id);

ALTER TABLE teams ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 2.5 team_members
-- ---------------------------------------------------------------------------
-- Many-to-many join between users and teams. Scoped to a workspace.
-- A user must first be a workspace member before joining a team.
-- ---------------------------------------------------------------------------

CREATE TABLE team_members (
  id         UUID      PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id    UUID      NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  user_id    UUID      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role       team_role NOT NULL DEFAULT 'member',
  joined_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (team_id, user_id)
);

CREATE INDEX idx_tm_team ON team_members (team_id);
CREATE INDEX idx_tm_user ON team_members (user_id);

ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 3. Workflow & Statuses
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 3.1 workflows
-- ---------------------------------------------------------------------------
-- Each team has one active workflow. The workflow defines the ordered status
-- pipeline and transition rules.
-- ---------------------------------------------------------------------------

CREATE TABLE workflows (
  id         UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id    UUID        NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  name       TEXT        NOT NULL DEFAULT 'Default',
  version    INT         NOT NULL DEFAULT 1,   -- incremented on structural changes
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (team_id)                             -- one active workflow per team
);

CREATE INDEX idx_workflows_team ON workflows (team_id);

ALTER TABLE workflows ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 3.2 workflow_statuses
-- ---------------------------------------------------------------------------
-- Ordered statuses within a workflow. Each status has a category (backlog,
-- started, completed, canceled) that drives UI grouping and lifecycle logic.
-- wip_limit is an optional constraint per column.
-- ---------------------------------------------------------------------------

CREATE TABLE workflow_statuses (
  id          UUID            PRIMARY KEY DEFAULT uuid_generate_v4(),
  workflow_id UUID            NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
  name        TEXT            NOT NULL,
  category    status_category NOT NULL DEFAULT 'backlog',
  color       TEXT            NOT NULL DEFAULT 'gray',
  wip_limit   INT,
  sort_order  INT             NOT NULL,
  created_at  TIMESTAMPTZ     NOT NULL DEFAULT now(),
  UNIQUE (workflow_id, name)
);

CREATE INDEX idx_ws_workflow ON workflow_statuses (workflow_id);

ALTER TABLE workflow_statuses ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 4. Projects & Milestones
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 4.1 projects
-- ---------------------------------------------------------------------------
-- Projects group related issues toward a defined outcome. A project has a
-- primary team but can span multiple teams. Progress is computed as completed
-- issues / total issues (weighted by estimate).
-- ---------------------------------------------------------------------------

CREATE TABLE projects (
  id          UUID           PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID          NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  team_id     UUID           NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  name        TEXT           NOT NULL,
  description TEXT,
  status      project_status NOT NULL DEFAULT 'planned',
  lead_id     UUID           REFERENCES users(id) ON DELETE SET NULL,
  start_date  DATE,
  target_date DATE,
  created_at  TIMESTAMPTZ    NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ    NOT NULL DEFAULT now()
);

CREATE INDEX idx_projects_workspace ON projects (workspace_id);
CREATE INDEX idx_projects_team ON projects (team_id);
CREATE INDEX idx_projects_status ON projects (status);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 4.2 milestones
-- ---------------------------------------------------------------------------
-- Dated checkpoints within a project. Render on the roadmap timeline.
-- ---------------------------------------------------------------------------

CREATE TABLE milestones (
  id          UUID             PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id  UUID             NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name        TEXT             NOT NULL,
  date        DATE             NOT NULL,
  status      milestone_status NOT NULL DEFAULT 'planned',
  created_at  TIMESTAMPTZ      NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ      NOT NULL DEFAULT now()
);

CREATE INDEX idx_milestones_project ON milestones (project_id);

ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 5. Cycles
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 5.1 cycles
-- ---------------------------------------------------------------------------
-- Fixed-length iterations for teams in cycle planning mode. One active cycle
-- per team at a time (configurable). Issues link via issue.cycle_id.
-- cycle.number is the team-scoped cycle counter (Cycle 1, Cycle 2, ...).
-- ---------------------------------------------------------------------------

CREATE TABLE cycles (
  id          UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id     UUID          NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  name        TEXT          NOT NULL,
  number      INT           NOT NULL,              -- team-scoped cycle counter
  start_date  DATE          NOT NULL,
  end_date    DATE          NOT NULL,
  status      cycle_status  NOT NULL DEFAULT 'future',
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ   NOT NULL DEFAULT now(),
  UNIQUE (team_id, number)
);

CREATE INDEX idx_cycles_team ON cycles (team_id);
CREATE INDEX idx_cycles_status ON cycles (status);

ALTER TABLE cycles ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 6. Issues
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 6.1 issues
-- ---------------------------------------------------------------------------
-- The atomic unit of work. Every issue has a workspace-scoped sequential number
-- displayed as <team.key>-<number> (e.g., TMP-142).
--
-- The number is derived from workspaces.issue_seq at creation time in a single
-- atomic transaction. parent_id creates a parent/child hierarchy for sub-issues.
--
-- archived_at signals a soft-archive; archived issues are hidden by default
-- but remain queryable. Deletion is a separate soft-delete flow with recovery.
-- ---------------------------------------------------------------------------

CREATE TABLE issues (
  id            UUID           PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id  UUID           NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  team_id       UUID           NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  number        INT            NOT NULL,              -- from workspace.issue_seq
  title         TEXT           NOT NULL,
  description   TEXT,                                -- Markdown content
  status_id     UUID           NOT NULL REFERENCES workflow_statuses(id) ON DELETE RESTRICT,
  priority      issue_priority NOT NULL DEFAULT 'none',
  assignee_id   UUID           REFERENCES users(id) ON DELETE SET NULL,
  project_id    UUID           REFERENCES projects(id) ON DELETE SET NULL,
  cycle_id      UUID           REFERENCES cycles(id) ON DELETE SET NULL,
  milestone_id  UUID           REFERENCES milestones(id) ON DELETE SET NULL,
  parent_id     UUID           REFERENCES issues(id) ON DELETE SET NULL,
  due_date      DATE,
  estimate      INT,                                 -- story points or effort estimate
  started_at    TIMESTAMPTZ,                         -- first enter of a "started" status
  completed_at  TIMESTAMPTZ,                         -- first enter of a "completed" status
  created_by_id UUID           NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ    NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ    NOT NULL DEFAULT now(),
  archived_at   TIMESTAMPTZ,
  deleted_at    TIMESTAMPTZ,                         -- soft-delete

  UNIQUE (workspace_id, number)
);

CREATE INDEX idx_issues_workspace ON issues (workspace_id);
CREATE INDEX idx_issues_team ON issues (team_id);
CREATE INDEX idx_issues_number ON issues (number);
CREATE INDEX idx_issues_status ON issues (status_id);
CREATE INDEX idx_issues_assignee ON issues (assignee_id);
CREATE INDEX idx_issues_project ON issues (project_id);
CREATE INDEX idx_issues_cycle ON issues (cycle_id);
CREATE INDEX idx_issues_parent ON issues (parent_id);
CREATE INDEX idx_issues_priority ON issues (priority);
CREATE INDEX idx_issues_created ON issues (created_at DESC);
-- Full-text search index
CREATE INDEX idx_issues_fts ON issues USING GIN (to_tsvector('english', title || ' ' || COALESCE(description, '')));

ALTER TABLE issues ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 6.2 issue_labels
-- ---------------------------------------------------------------------------
-- Many-to-many join between issues and labels.
-- ---------------------------------------------------------------------------

CREATE TABLE issue_labels (
  issue_id UUID NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
  label_id UUID NOT NULL REFERENCES labels(id) ON DELETE CASCADE,
  PRIMARY KEY (issue_id, label_id)
);

CREATE INDEX idx_il_issue ON issue_labels (issue_id);
CREATE INDEX idx_il_label ON issue_labels (label_id);

ALTER TABLE issue_labels ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 6.3 issue_relations
-- ---------------------------------------------------------------------------
-- Directed relationships between issues: blocks, blocked_by, relates_to, duplicate_of.
-- Circular constraint: source != target.
-- ---------------------------------------------------------------------------

CREATE TABLE issue_relations (
  id         UUID               PRIMARY KEY DEFAULT uuid_generate_v4(),
  source_id  UUID               NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
  target_id  UUID               NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
  type       issue_relation_type NOT NULL,
  created_at TIMESTAMPTZ        NOT NULL DEFAULT now(),
  UNIQUE (source_id, target_id, type),
  CONSTRAINT chk_no_self_relation CHECK (source_id != target_id)
);

CREATE INDEX idx_ir_source ON issue_relations (source_id);
CREATE INDEX idx_ir_target ON issue_relations (target_id);

ALTER TABLE issue_relations ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 6.4 issue_collaborators
-- ---------------------------------------------------------------------------
-- Additional collaborators on an issue beyond the primary assignee.
-- Both assignee and collaborators are notified on status changes.
-- ---------------------------------------------------------------------------

CREATE TABLE issue_collaborators (
  issue_id UUID NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
  user_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (issue_id, user_id)
);

CREATE INDEX idx_icollab_user ON issue_collaborators (user_id);

ALTER TABLE issue_collaborators ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 7. Labels
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 7.1 labels
-- ---------------------------------------------------------------------------
-- Labels are team-scoped (team_id NOT NULL) or workspace-level defaults
-- (team_id IS NULL). Labels have a color (theme token), an optional group
-- (e.g., "type", "area"), and a description.
-- ---------------------------------------------------------------------------

CREATE TABLE labels (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id     UUID        REFERENCES teams(id) ON DELETE CASCADE,  -- NULL = workspace-level
  name        TEXT        NOT NULL,
  color       TEXT        NOT NULL DEFAULT 'gray',
  "group"     TEXT,                                                -- e.g., "type", "area"
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (team_id, name)
);

CREATE INDEX idx_labels_team ON labels (team_id);

ALTER TABLE labels ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 8. Comments
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 8.1 comments
-- ---------------------------------------------------------------------------
-- Threaded comments on issues. parent_id enables nested replies.
-- Markdown body with @mention and TMP-<n> link support.
-- Soft-delete via deleted_at; edit history is tracked via activity_log.
-- ---------------------------------------------------------------------------

CREATE TABLE comments (
  id         UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  issue_id   UUID        NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
  parent_id  UUID        REFERENCES comments(id) ON DELETE CASCADE,  -- threading
  author_id  UUID        NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  body       TEXT        NOT NULL,                                   -- Markdown
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX idx_comments_issue ON comments (issue_id);
CREATE INDEX idx_comments_parent ON comments (parent_id);
CREATE INDEX idx_comments_author ON comments (author_id);

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 9. Activity Log
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 9.1 activity_log
-- ---------------------------------------------------------------------------
-- Immutable, append-only audit log of every field change on issues.
-- Each entry captures the actor, issue, field changed, old and new values.
-- Grouped/collapsible in the UI to reduce noise.
-- RLS: read-only after insert; no UPDATE or DELETE allowed.
-- ---------------------------------------------------------------------------

CREATE TABLE activity_log (
  id         UUID          PRIMARY KEY DEFAULT uuid_generate_v4(),
  issue_id   UUID          NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
  actor_id   UUID          NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  type       activity_type NOT NULL,
  from_value JSONB,
  to_value   JSONB,
  created_at TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX idx_activity_issue ON activity_log (issue_id);
CREATE INDEX idx_activity_actor ON activity_log (actor_id);
CREATE INDEX idx_activity_created ON activity_log (created_at DESC);

ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 10. Notifications
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 10.1 notifications
-- ---------------------------------------------------------------------------
-- In-app notifications. Triggered by mentions, assignments, status changes
-- on subscribed issues, due-date reminders, and cycle events.
-- read_at is NULL until the user opens it; then it's marked as read.
-- payload is a JSON blob with type-specific context (e.g., issue title,
-- actor name, etc.).
-- ---------------------------------------------------------------------------

CREATE TABLE notifications (
  id         UUID              PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID              NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  workspace_id UUID            NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  type       notification_type NOT NULL,
  issue_id   UUID              REFERENCES issues(id) ON DELETE SET NULL,
  cycle_id   UUID              REFERENCES cycles(id) ON DELETE SET NULL,
  actor_id   UUID              REFERENCES users(id) ON DELETE SET NULL,
  payload    JSONB             NOT NULL DEFAULT '{}',
  read_at    TIMESTAMPTZ,                                              -- NULL = unread
  created_at TIMESTAMPTZ       NOT NULL DEFAULT now()
);

CREATE INDEX idx_notif_user ON notifications (user_id);
CREATE INDEX idx_notif_user_unread ON notifications (user_id) WHERE read_at IS NULL;
CREATE INDEX idx_notif_issue ON notifications (issue_id);
CREATE INDEX idx_notif_created ON notifications (created_at DESC);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 10.2 notification_preferences
-- ---------------------------------------------------------------------------
-- Per-user notification settings. Controls which triggers send notifications
-- and through which channels (in-app, email, or both).
-- ---------------------------------------------------------------------------

CREATE TABLE notification_preferences (
  user_id           UUID      PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  in_app_enabled    BOOLEAN   NOT NULL DEFAULT TRUE,
  email_frequency   TEXT      NOT NULL DEFAULT 'daily',  -- 'instant', 'daily', 'weekly', 'off'
  mention_enabled   BOOLEAN   NOT NULL DEFAULT TRUE,
  assigned_enabled  BOOLEAN   NOT NULL DEFAULT TRUE,
  subscribed_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  due_reminder_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  cycle_event_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  focus_until       TIMESTAMPTZ,
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- 10.3 issue_subscriptions
-- ---------------------------------------------------------------------------
-- Users can subscribe to receive notifications on an issue without being
-- the assignee or a collaborator.
-- ---------------------------------------------------------------------------

CREATE TABLE issue_subscriptions (
  issue_id UUID NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
  user_id  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (issue_id, user_id)
);

CREATE INDEX idx_isub_user ON issue_subscriptions (user_id);

ALTER TABLE issue_subscriptions ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 11. Integrations
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 11.1 integrations
-- ---------------------------------------------------------------------------
-- Workspace-level integrations (GitHub, Slack, Figma, etc.).
-- config stores encrypted secrets and configuration details.
-- ---------------------------------------------------------------------------

CREATE TABLE integrations (
  id            UUID             PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id  UUID             NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  type          integration_type NOT NULL,
  config        JSONB            NOT NULL DEFAULT '{}',  -- encrypted secrets
  enabled       BOOLEAN          NOT NULL DEFAULT TRUE,
  created_by    UUID             NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ      NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ      NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, type)
);

CREATE INDEX idx_integrations_workspace ON integrations (workspace_id);

ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 12. Lenses (Saved Filters)
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 12.1 lenses
-- ---------------------------------------------------------------------------
-- Saved filter views (board, list, spreadsheet, timeline) that encode
-- the full filter + grouping + sort state. Shareable via URL.
-- Personal lenses: team_id IS NULL, owner_id set.
-- Team-shared lenses: team_id set.
-- ---------------------------------------------------------------------------

CREATE TABLE lenses (
  id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id  UUID        NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  team_id       UUID        REFERENCES teams(id) ON DELETE CASCADE,
  owner_id      UUID        REFERENCES users(id) ON DELETE CASCADE,
  name          TEXT        NOT NULL,
  description   TEXT,
  view_type     TEXT        NOT NULL DEFAULT 'list',   -- 'board', 'list', 'spreadsheet', 'timeline'
  filters       JSONB       NOT NULL DEFAULT '{}',     -- serialized filter state
  grouping      JSONB       NOT NULL DEFAULT '[]',     -- grouping configuration
  sort          JSONB       NOT NULL DEFAULT '[]',     -- sort configuration
  is_shared     BOOLEAN     NOT NULL DEFAULT FALSE,    -- team-scoped sharing
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_lenses_workspace ON lenses (workspace_id);
CREATE INDEX idx_lenses_team ON lenses (team_id);
CREATE INDEX idx_lenses_owner ON lenses (owner_id);

ALTER TABLE lenses ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 13. Attachments
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 13.1 attachments
-- ---------------------------------------------------------------------------
-- File attachments on issues and comments. Stored in S3-compatible object
-- storage with signed URLs. MIME type and size tracked for validation.
-- ---------------------------------------------------------------------------

CREATE TABLE attachments (
  id          UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  issue_id    UUID        REFERENCES issues(id) ON DELETE CASCADE,
  comment_id  UUID        REFERENCES comments(id) ON DELETE CASCADE,
  uploader_id UUID        NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  filename    TEXT        NOT NULL,
  mime_type   TEXT        NOT NULL,
  size_bytes  BIGINT      NOT NULL,
  storage_key TEXT        NOT NULL,                     -- S3 object key
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_attachment_target CHECK (
    (issue_id IS NOT NULL AND comment_id IS NULL) OR
    (issue_id IS NULL AND comment_id IS NOT NULL) OR
    (issue_id IS NOT NULL AND comment_id IS NOT NULL)  -- comment attachments also reference issue
  )
);

CREATE INDEX idx_attachments_issue ON attachments (issue_id);
CREATE INDEX idx_attachments_comment ON attachments (comment_id);

ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 14. Invite Tokens
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 14.1 invite_tokens
-- ---------------------------------------------------------------------------
-- Time-limited invitation tokens for workspace membership. Expired tokens are
-- cleaned up periodically. Accepted tokens are marked as used.
-- ---------------------------------------------------------------------------

CREATE TABLE invite_tokens (
  id              UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id    UUID        NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  email           TEXT        NOT NULL,
  role            workspace_role NOT NULL DEFAULT 'member',
  invited_by      UUID        NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  token           TEXT        NOT NULL UNIQUE,
  expires_at      TIMESTAMPTZ NOT NULL,
  accepted_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_invites_workspace ON invite_tokens (workspace_id);
CREATE INDEX idx_invites_email ON invite_tokens (email);
CREATE INDEX idx_invites_token ON invite_tokens (token);

ALTER TABLE invite_tokens ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 15. Audit Log (Admin)
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 15.1 audit_log
-- ---------------------------------------------------------------------------
-- Immutable workspace-level audit trail for admin and sensitive actions.
-- Covers member management, SSO config, billing, integrations, team changes,
-- data exports, and branding updates.
-- ---------------------------------------------------------------------------

CREATE TABLE audit_log (
  id            UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id  UUID         NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  actor_id      UUID         NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  action        audit_action NOT NULL,
  target_type   TEXT,                                        -- e.g., 'user', 'team', 'integration'
  target_id     UUID,
  metadata      JSONB        NOT NULL DEFAULT '{}',          -- additional context
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE INDEX idx_audit_workspace ON audit_log (workspace_id);
CREATE INDEX idx_audit_actor ON audit_log (actor_id);
CREATE INDEX idx_audit_created ON audit_log (created_at DESC);

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 16. Team Health Snapshots (for deterministic metrics)
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 16.1 team_health_snapshots
-- ---------------------------------------------------------------------------
-- Periodic snapshots of team metrics (cycle load, carry-over, WIP, stale drift,
-- throughput) computed deterministically at cycle boundaries. Used by the
-- Team Health panel (F-HEALTH). No ML involved — pure aggregation.
-- ---------------------------------------------------------------------------

CREATE TABLE team_health_snapshots (
  id               UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id          UUID        NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  cycle_id         UUID        REFERENCES cycles(id) ON DELETE SET NULL,
  snapshot_type    TEXT        NOT NULL,                        -- 'cycle_end', 'weekly', 'on_demand'
  committed_points INT         NOT NULL DEFAULT 0,
  completed_points INT         NOT NULL DEFAULT 0,
  carry_over_count INT         NOT NULL DEFAULT 0,
  wip_imbalance    JSONB       NOT NULL DEFAULT '[]',           -- [{userId, inProgressCount}]
  stale_count      INT         NOT NULL DEFAULT 0,
  throughput       INT         NOT NULL DEFAULT 0,              -- completed issues/week
  snapshot_date    DATE        NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (team_id, cycle_id, snapshot_type)
);

CREATE INDEX idx_ths_team ON team_health_snapshots (team_id);
CREATE INDEX idx_ths_cycle ON team_health_snapshots (cycle_id);
CREATE INDEX idx_ths_date ON team_health_snapshots (snapshot_date);

ALTER TABLE team_health_snapshots ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 17. Workflow Transition Rules (non-AI automations)
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 17.1 workflow_rules
-- ---------------------------------------------------------------------------
-- Non-AI rule-based automations attached to workflow status transitions.
-- When an issue enters a target status, matching rules fire.
-- Actions: notify_channel (Slack), set_field (due date, priority), auto_assign,
-- auto_unassign, close_sub_issues.
-- ---------------------------------------------------------------------------

CREATE TABLE workflow_rules (
  id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  workflow_id   UUID        NOT NULL REFERENCES workflows(id) ON DELETE CASCADE,
  target_status_id UUID     NOT NULL REFERENCES workflow_statuses(id) ON DELETE CASCADE,
  name          TEXT        NOT NULL,
  action        TEXT        NOT NULL,                      -- 'notify_channel', 'set_field', 'auto_assign', 'auto_unassign', 'close_sub_issues'
  config        JSONB       NOT NULL DEFAULT '{}',         -- action-specific config
  enabled       BOOLEAN     NOT NULL DEFAULT TRUE,
  sort_order    INT         NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_wfr_workflow ON workflow_rules (workflow_id);
CREATE INDEX idx_wfr_status ON workflow_rules (target_status_id);

ALTER TABLE workflow_rules ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 18. Application Sequences (for atomic counter generation)
-- ============================================================================

-- Issue numbers are managed by upgrading workspaces.issue_seq atomically.
-- The application performs:
--   UPDATE workspaces SET issue_seq = issue_seq + 1 WHERE id = $1 RETURNING issue_seq;
-- For cycle numbering, use:
--   SELECT COALESCE(MAX(number), 0) + 1 FROM cycles WHERE team_id = $1;

-- ============================================================================
-- 19. Row-Level Security Policies
-- ============================================================================

-- The following policies enforce workspace isolation. Every table that
-- contains a workspace_id (or teams/cycles/labels that join to one) must
-- only return rows where the requesting user is a member of that workspace.
--
-- Helper function: returns TRUE if the authenticated user is a member
-- of the given workspace with an active membership.
-- ============================================================================

CREATE OR REPLACE FUNCTION is_workspace_member(ws_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM workspace_members
    WHERE workspace_id = ws_id
      AND user_id = auth.uid()
      AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Workspace helper: get workspace_id from a team
CREATE OR REPLACE FUNCTION team_workspace_id(t_id UUID)
RETURNS UUID AS $$
  SELECT workspace_id FROM teams WHERE id = t_id;
$$ LANGUAGE sql STABLE;

-- users: users can read their own row; admins can read workspace members
CREATE POLICY users_read_own ON users
  FOR SELECT USING (id = auth.uid());

CREATE POLICY users_read_workspace ON users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM workspace_members wm
      WHERE wm.user_id = users.id
        AND wm.status = 'active'
        AND is_workspace_member(wm.workspace_id)
    )
  );

-- workspaces: members can read their own workspaces
CREATE POLICY workspaces_read ON workspaces
  FOR SELECT USING (is_workspace_member(id));

CREATE POLICY workspaces_update ON workspaces
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM workspace_members
            WHERE workspace_id = id
              AND user_id = auth.uid()
              AND role IN ('owner', 'admin')
              AND status = 'active')
  );

-- workspace_members: members can see other members; admins can manage
CREATE POLICY wm_read ON workspace_members
  FOR SELECT USING (is_workspace_member(workspace_id));

CREATE POLICY wm_insert ON workspace_members
  FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM workspace_members
            WHERE workspace_id = workspace_id
              AND user_id = auth.uid()
              AND role IN ('owner', 'admin')
              AND status = 'active')
    OR
    EXISTS (SELECT 1 FROM invite_tokens
            WHERE token = current_setting('app.invite_token', true)::TEXT
              AND workspace_id = workspace_members.workspace_id
              AND email = (SELECT email FROM users WHERE id = auth.uid())
              AND accepted_at IS NULL
              AND expires_at > now())
  );

CREATE POLICY wm_update ON workspace_members
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM workspace_members
            WHERE workspace_id = workspace_id
              AND user_id = auth.uid()
              AND role IN ('owner', 'admin')
              AND status = 'active')
  );

CREATE POLICY wm_delete ON workspace_members
  FOR DELETE USING (
    EXISTS (SELECT 1 FROM workspace_members
            WHERE workspace_id = workspace_id
              AND user_id = auth.uid()
              AND role IN ('owner', 'admin')
              AND status = 'active')
  );

-- teams: workspace members can read; admins create/modify
CREATE POLICY teams_read ON teams
  FOR SELECT USING (is_workspace_member(workspace_id));

CREATE POLICY teams_insert ON teams
  FOR INSERT WITH CHECK (
    is_workspace_member(workspace_id)
    AND EXISTS (SELECT 1 FROM workspace_members
                WHERE workspace_id = teams.workspace_id
                  AND user_id = auth.uid()
                  AND role IN ('owner', 'admin')
                  AND status = 'active')
  );

CREATE POLICY teams_update ON teams
  FOR UPDATE USING (is_workspace_member(workspace_id));

CREATE POLICY teams_delete ON teams
  FOR DELETE USING (
    is_workspace_member(workspace_id)
    AND EXISTS (SELECT 1 FROM workspace_members
                WHERE workspace_id = teams.workspace_id
                  AND user_id = auth.uid()
                  AND role IN ('owner', 'admin')
                  AND status = 'active')
  );

-- team_members
CREATE POLICY tm_read ON team_members
  FOR SELECT USING (is_workspace_member(team_workspace_id(team_id)));

CREATE POLICY tm_insert ON team_members
  FOR INSERT WITH CHECK (
    is_workspace_member(team_workspace_id(team_id))
  );

CREATE POLICY tm_delete ON team_members
  FOR DELETE USING (
    is_workspace_member(team_workspace_id(team_id))
  );

-- workflows / workflow_statuses / workflow_rules
CREATE POLICY wf_read ON workflows
  FOR SELECT USING (is_workspace_member(team_workspace_id(team_id)));
CREATE POLICY wf_write ON workflows
  FOR ALL USING (
    is_workspace_member(team_workspace_id(team_id))
    AND EXISTS (SELECT 1 FROM team_members
                WHERE team_id = workflows.team_id
                  AND user_id = auth.uid()
                  AND role = 'lead')
  );

-- projects
CREATE POLICY proj_read ON projects
  FOR SELECT USING (is_workspace_member(workspace_id));
CREATE POLICY proj_write ON projects
  FOR INSERT USING (is_workspace_member(workspace_id));
CREATE POLICY proj_update ON projects
  FOR UPDATE USING (is_workspace_member(workspace_id));
CREATE POLICY proj_delete ON projects
  FOR DELETE USING (
    is_workspace_member(workspace_id)
    AND EXISTS (SELECT 1 FROM workspace_members
                WHERE workspace_id = projects.workspace_id
                  AND user_id = auth.uid()
                  AND role IN ('owner', 'admin')
                  AND status = 'active')
  );

-- milestones
CREATE POLICY ms_read ON milestones
  FOR SELECT USING (
    is_workspace_member((SELECT workspace_id FROM projects WHERE id = project_id))
  );
CREATE POLICY ms_write ON milestones
  FOR ALL USING (
    is_workspace_member((SELECT workspace_id FROM projects WHERE id = project_id))
  );

-- cycles
CREATE POLICY cyc_read ON cycles
  FOR SELECT USING (is_workspace_member(team_workspace_id(team_id)));
CREATE POLICY cyc_write ON cycles
  FOR ALL USING (is_workspace_member(team_workspace_id(team_id)));

-- issues
CREATE POLICY iss_read ON issues
  FOR SELECT USING (is_workspace_member(workspace_id));
CREATE POLICY iss_insert ON issues
  FOR INSERT WITH CHECK (is_workspace_member(workspace_id));
CREATE POLICY iss_update ON issues
  FOR UPDATE USING (is_workspace_member(workspace_id));
CREATE POLICY iss_delete ON issues
  FOR DELETE USING (is_workspace_member(workspace_id));

-- issue_labels, issue_relations, issue_collaborators — inherit issue RLS
CREATE POLICY il_read ON issue_labels
  FOR SELECT USING (
    is_workspace_member((SELECT workspace_id FROM issues WHERE id = issue_id))
  );
CREATE POLICY il_write ON issue_labels
  FOR ALL USING (
    is_workspace_member((SELECT workspace_id FROM issues WHERE id = issue_id))
  );

CREATE POLICY ir_read ON issue_relations
  FOR SELECT USING (
    is_workspace_member((SELECT workspace_id FROM issues WHERE id = source_id))
  );
CREATE POLICY ir_write ON issue_relations
  FOR ALL USING (
    is_workspace_member((SELECT workspace_id FROM issues WHERE id = source_id))
  );

CREATE POLICY icollab_read ON issue_collaborators
  FOR SELECT USING (
    is_workspace_member((SELECT workspace_id FROM issues WHERE id = issue_id))
  );
CREATE POLICY icollab_write ON issue_collaborators
  FOR ALL USING (
    is_workspace_member((SELECT workspace_id FROM issues WHERE id = issue_id))
  );

-- labels (team-scoped or workspace-level)
CREATE POLICY lbl_read_team ON labels
  FOR SELECT USING (
    (team_id IS NOT NULL AND is_workspace_member(team_workspace_id(team_id)))
    OR (team_id IS NULL)  -- workspace-level labels: any workspace member
  );
CREATE POLICY lbl_write_team ON labels
  FOR ALL USING (
    team_id IS NOT NULL
    AND is_workspace_member(team_workspace_id(team_id))
    AND EXISTS (SELECT 1 FROM team_members
                WHERE team_id = labels.team_id
                  AND user_id = auth.uid()
                  AND role = 'lead')
  );

-- comments
CREATE POLICY com_read ON comments
  FOR SELECT USING (
    is_workspace_member((SELECT workspace_id FROM issues WHERE id = issue_id))
  );
CREATE POLICY com_insert ON comments
  FOR INSERT WITH CHECK (
    is_workspace_member((SELECT workspace_id FROM issues WHERE id = issue_id))
  );
CREATE POLICY com_update_own ON comments
  FOR UPDATE USING (author_id = auth.uid());

-- activity_log: immutable; workspace members can read
CREATE POLICY al_read ON activity_log
  FOR SELECT USING (
    is_workspace_member((SELECT workspace_id FROM issues WHERE id = issue_id))
  );
CREATE POLICY al_insert ON activity_log
  FOR INSERT WITH CHECK (
    is_workspace_member((SELECT workspace_id FROM issues WHERE id = issue_id))
  );

-- notifications
CREATE POLICY notif_read ON notifications
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY notif_update ON notifications
  FOR UPDATE USING (user_id = auth.uid());    -- mark as read

-- notification_preferences
CREATE POLICY npref_read ON notification_preferences
  FOR SELECT USING (user_id = auth.uid());
CREATE POLICY npref_write ON notification_preferences
  FOR ALL USING (user_id = auth.uid());

-- issue_subscriptions
CREATE POLICY isub_read ON issue_subscriptions
  FOR SELECT USING (
    is_workspace_member((SELECT workspace_id FROM issues WHERE id = issue_id))
  );
CREATE POLICY isub_write ON issue_subscriptions
  FOR ALL USING (user_id = auth.uid());

-- integrations
CREATE POLICY int_read ON integrations
  FOR SELECT USING (is_workspace_member(workspace_id));
CREATE POLICY int_write ON integrations
  FOR ALL USING (
    is_workspace_member(workspace_id)
    AND EXISTS (SELECT 1 FROM workspace_members
                WHERE workspace_id = integrations.workspace_id
                  AND user_id = auth.uid()
                  AND role IN ('owner', 'admin')
                  AND status = 'active')
  );

-- lenses
CREATE POLICY len_read ON lenses
  FOR SELECT USING (is_workspace_member(workspace_id));
CREATE POLICY len_write_own ON lenses
  FOR ALL USING (owner_id = auth.uid());
CREATE POLICY len_write_team ON lenses
  FOR ALL USING (
    team_id IS NOT NULL
    AND is_workspace_member(team_workspace_id(team_id))
    AND EXISTS (SELECT 1 FROM team_members
                WHERE team_id = lenses.team_id
                  AND user_id = auth.uid()
                  AND role = 'lead')
  );

-- attachments
CREATE POLICY att_read ON attachments
  FOR SELECT USING (
    (issue_id IS NOT NULL AND is_workspace_member((SELECT workspace_id FROM issues WHERE id = issue_id)))
  );
CREATE POLICY att_insert ON attachments
  FOR INSERT WITH CHECK (
    uploader_id = auth.uid()
  );

-- invite_tokens
CREATE POLICY invt_read ON invite_tokens
  FOR SELECT USING (
    is_workspace_member(workspace_id)
    OR email = (SELECT email FROM users WHERE id = auth.uid())
  );
CREATE POLICY invt_insert ON invite_tokens
  FOR INSERT WITH CHECK (
    is_workspace_member(workspace_id)
    AND EXISTS (SELECT 1 FROM workspace_members
                WHERE workspace_id = invite_tokens.workspace_id
                  AND user_id = auth.uid()
                  AND role IN ('owner', 'admin')
                  AND status = 'active')
  );

-- audit_log: admins only
CREATE POLICY aul_read ON audit_log
  FOR SELECT USING (
    is_workspace_member(workspace_id)
    AND EXISTS (SELECT 1 FROM workspace_members
                WHERE workspace_id = audit_log.workspace_id
                  AND user_id = auth.uid()
                  AND role IN ('owner', 'admin')
                  AND status = 'active')
  );

-- team_health_snapshots
CREATE POLICY ths_read ON team_health_snapshots
  FOR SELECT USING (is_workspace_member(team_workspace_id(team_id)));

-- ============================================================================
-- 20. Triggers for updated_at
-- ============================================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with an updated_at column
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_workspaces_updated_at BEFORE UPDATE ON workspaces
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_teams_updated_at BEFORE UPDATE ON teams
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_workflows_updated_at BEFORE UPDATE ON workflows
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_projects_updated_at BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_milestones_updated_at BEFORE UPDATE ON milestones
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_cycles_updated_at BEFORE UPDATE ON cycles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_issues_updated_at BEFORE UPDATE ON issues
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_comments_updated_at BEFORE UPDATE ON comments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_labels_updated_at BEFORE UPDATE ON labels
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_integrations_updated_at BEFORE UPDATE ON integrations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_lenses_updated_at BEFORE UPDATE ON lenses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trg_wfr_updated_at BEFORE UPDATE ON workflow_rules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================================
-- End of Database Design
-- ============================================================================
