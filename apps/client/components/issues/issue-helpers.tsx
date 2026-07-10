"use client";

import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChartBar, DotsSixVertical, FolderSimple, Plus } from "@phosphor-icons/react/dist/ssr";
import { format } from "date-fns";
import type { CreateIssueContext } from "@/components/issues/IssueQuickCreateModal";
import { IssueRowBase } from "@/components/issues/IssueRowBase";
import { ProgressCircle } from "@/components/progress-circle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ProjectTask } from "@/lib/data/project-details";
import type { FilterCounts, Project } from "@/lib/data/projects";
import { cn } from "@/lib/utils";
import type { FilterChip as FilterChipType } from "@/lib/view-options";

export type ProjectIssueGroup = {
  project: Project;
  issues: ProjectTask[];
};

export function filterIssuesByChips(issues: ProjectTask[], chips: FilterChipType[]): ProjectTask[] {
  if (!chips.length) return issues;

  const memberValues = chips
    .filter((chip) => chip.key.toLowerCase().startsWith("member") || chip.key.toLowerCase() === "pic")
    .map((chip) => chip.value.toLowerCase());

  if (!memberValues.length) return issues;

  return issues.filter((issue) => {
    const name = issue.assignee?.name.toLowerCase() ?? "";

    for (const value of memberValues) {
      if (value === "no member" && !issue.assignee) return true;
      if (value === "current member" && issue.assignee) return true;
      if (value && name.includes(value)) return true;
    }

    return false;
  });
}

export function computeIssueFilterCounts(issues: ProjectTask[]): FilterCounts {
  const counts: FilterCounts = {
    members: {
      "no-member": 0,
      current: 0,
      jason: 0,
    },
  };

  for (const issue of issues) {
    if (!issue.assignee) {
      counts.members!["no-member"] = (counts.members?.["no-member"] || 0) + 1;
    } else {
      counts.members!.current = (counts.members?.current || 0) + 1;

      const name = issue.assignee.name.toLowerCase();
      if (name.includes("jason duong")) {
        counts.members!.jason = (counts.members?.jason || 0) + 1;
      }
    }
  }

  return counts;
}

export function getIssueDescriptionSnippet(issue: ProjectTask): string {
  if (!issue.description) return "";
  const plain = issue.description
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return plain;
}

export type ProjectIssuesSectionProps = {
  group: ProjectIssueGroup;
  onToggleIssue: (issueId: string) => void;
  onAddIssue: (context: CreateIssueContext) => void;
};

export function ProjectIssuesSection({ group, onToggleIssue, onAddIssue }: ProjectIssuesSectionProps) {
  const { project, issues } = group;
  const total = issues.length;
  const done = issues.filter((i) => i.status === "done").length;
  const percent = total ? Math.round((done / total) * 100) : 0;

  return (
    <section className="max-w-6xl mx-auto rounded-3xl border border-border bg-muted shadow-[var(--shadow-workstream)] p-3 space-y-2">
      <header className="flex items-center justify-between gap-4 px-0 py-1">
        <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground">
          <FolderSimple className="h-5 w-5" weight="regular" />
        </div>
        <div className="flex-1 space-y-1">
          <span className="text-sm font-semibold leading-tight">{project.name}</span>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <ChartBar className="h-3 w-3" weight="regular" />
              <span className="font-medium">{capitalize(project.priority)}</span>
            </span>
            <div className="h-4 w-px bg-border/70 hidden sm:inline" />
            {project.typeLabel && project.durationLabel && (
              <>
                <span className="rounded-full bg-muted px-2 py-0.5 font-medium hidden sm:inline">
                  {project.typeLabel} {project.durationLabel}
                </span>
                <div className="h-4 w-px bg-border/70 hidden sm:inline" />
              </>
            )}
            <span className="rounded-full bg-muted px-2 py-0.5 font-medium hidden sm:inline">
              {getProjectStatusLabel(project.status)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="font-medium">
            {done}/{total}
          </span>
          <ProgressCircle progress={percent} color="var(--chart-2)" size={18} />
          <div className="h-4 w-px bg-border/80" />
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            className="size-7 rounded-full text-muted-foreground hover:bg-transparent"
            aria-label="Add issue"
            onClick={() =>
              onAddIssue({
                projectId: project.id,
              })
            }
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </header>

      <div className="space-y-1 px-2 py-3 bg-background rounded-2xl border border-border">
        <SortableContext items={issues.map((issue) => issue.id)} strategy={verticalListSortingStrategy}>
          {issues.map((issue) => (
            <IssueRowDnD key={issue.id} issue={issue} onToggle={() => onToggleIssue(issue.id)} />
          ))}
        </SortableContext>
      </div>
    </section>
  );
}

export type IssueBadgesProps = {
  workstreamName?: string;
  className?: string;
};

export function IssueBadges({ workstreamName, className }: IssueBadgesProps) {
  if (!workstreamName) return null;

  return (
    <Badge variant="muted" className={cn("whitespace-nowrap text-[11px]", className)}>
      {workstreamName}
    </Badge>
  );
}

export type IssueStatusProps = {
  status: ProjectTask["status"];
};

export function IssueStatus({ status }: IssueStatusProps) {
  const label = getStatusLabel(status);
  const color = getStatusColor(status);

  return <span className={cn("font-medium", color)}>{label}</span>;
}

function getStatusLabel(status: ProjectTask["status"]): string {
  switch (status) {
    case "done":
      return "Done";
    case "in-progress":
      return "In Progress";
    default:
      return "To do";
  }
}

function getStatusColor(status: ProjectTask["status"]): string {
  switch (status) {
    case "done":
      return "text-emerald-500";
    case "in-progress":
      return "text-amber-500";
    default:
      return "text-muted-foreground";
  }
}

function getProjectStatusLabel(status: Project["status"]): string {
  switch (status) {
    case "active":
      return "In Progress";
    case "planned":
      return "Planned";
    case "backlog":
      return "Backlog";
    case "completed":
      return "Completed";
    case "cancelled":
      return "Cancelled";
    default:
      return capitalize(status);
  }
}

function capitalize(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export type IssuePriorityProps = {
  priority: NonNullable<ProjectTask["priority"]>;
  className?: string;
};

export function IssuePriority({ priority, className }: IssuePriorityProps) {
  const label = getPriorityLabel(priority);

  return (
    <span className={cn("rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground", className)}>
      {label}
    </span>
  );
}

function getPriorityLabel(priority: NonNullable<ProjectTask["priority"]>): string {
  switch (priority) {
    case "high":
      return "High";
    case "medium":
      return "Medium";
    case "low":
      return "Low";
    case "urgent":
      return "Urgent";
    default:
      return "No priority";
  }
}

export type IssueRowDnDProps = {
  issue: ProjectTask;
  onToggle: () => void;
};

export function IssueRowDnD({ issue, onToggle }: IssueRowDnDProps) {
  const isDone = issue.status === "done";

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: issue.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <IssueRowBase
        checked={isDone}
        title={issue.name}
        onCheckedChange={onToggle}
        titleAriaLabel={issue.name}
        titleSuffix={<IssueBadges workstreamName={issue.workstreamName} className="hidden sm:inline" />}
        subtitle={<div className="hidden sm:inline">{getIssueDescriptionSnippet(issue)}</div>}
        meta={
          <>
            <IssueStatus status={issue.status} />
            {issue.startDate && (
              <span className="text-muted-foreground hidden sm:inline">Start: {format(issue.startDate, "dd/MM")}</span>
            )}
            {issue.dueLabel && <span className="text-muted-foreground hidden sm:inline">{issue.dueLabel}</span>}
            {issue.priority && <IssuePriority priority={issue.priority} className="hidden sm:inline" />}
            {issue.tag && (
              <Badge variant="outline" className="whitespace-nowrap text-[11px] hidden sm:inline">
                {issue.tag}
              </Badge>
            )}
            {issue.assignee && (
              <Avatar className="size-6">
                {issue.assignee.avatarUrl && <AvatarImage src={issue.assignee.avatarUrl} alt={issue.assignee.name} />}
                <AvatarFallback>{issue.assignee.name.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
            )}
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              className="size-7 rounded-md text-muted-foreground cursor-grab active:cursor-grabbing"
              aria-label="Reorder issue"
              {...attributes}
              {...listeners}
            >
              <DotsSixVertical className="h-4 w-4" weight="regular" />
            </Button>
          </>
        }
        className={isDragging ? "opacity-60" : ""}
      />
    </div>
  );
}

export type ProjectIssueListViewProps = {
  groups: ProjectIssueGroup[];
  onToggleIssue: (issueId: string) => void;
  onAddIssue: (context: CreateIssueContext) => void;
};

export function ProjectIssueListView({ groups, onToggleIssue, onAddIssue }: ProjectIssueListViewProps) {
  return (
    <>
      {groups.map((group) => (
        <ProjectIssuesSection
          key={group.project.id}
          group={group}
          onToggleIssue={onToggleIssue}
          onAddIssue={onAddIssue}
        />
      ))}
    </>
  );
}
