"use client";

import { closestCenter, DndContext, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { Plus, Sparkle } from "@phosphor-icons/react/dist/ssr";
import { useMemo, useState } from "react";
import { ChipOverflow } from "@/components/chip-overflow";
import { FilterPopover } from "@/components/filter-popover";
import { type CreateIssueContext, IssueQuickCreateModal } from "@/components/issues/IssueQuickCreateModal";
import { IssueWeekBoardView } from "@/components/issues/IssueWeekBoardView";
import {
  computeIssueFilterCounts,
  filterIssuesByChips,
  type ProjectIssueGroup,
  ProjectIssueListView,
} from "@/components/issues/issue-helpers";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { ViewOptionsPopover } from "@/components/view-options-popover";
import { getProjectDetailsById, getProjectTasks, type ProjectTask } from "@/lib/data/project-details";
import { type FilterCounts, projects } from "@/lib/data/projects";
import { DEFAULT_VIEW_OPTIONS, type FilterChip as FilterChipType, type ViewOptions } from "@/lib/view-options";

export function MyIssuesPage() {
  const [groups, setGroups] = useState<ProjectIssueGroup[]>(() => {
    return projects
      .map((project) => {
        const details = getProjectDetailsById(project.id);
        const issues = getProjectTasks(details);
        return { project, issues };
      })
      .filter((group) => group.issues.length > 0);
  });

  const [filters, setFilters] = useState<FilterChipType[]>([{ key: "members", value: "jason" }]);
  const [viewOptions, setViewOptions] = useState<ViewOptions>(DEFAULT_VIEW_OPTIONS);

  const [isCreateIssueOpen, setIsCreateIssueOpen] = useState(false);
  const [createContext, setCreateContext] = useState<CreateIssueContext | undefined>(undefined);
  const [editingIssue, setEditingIssue] = useState<ProjectTask | undefined>(undefined);

  const counts = useMemo<FilterCounts>(() => {
    const allIssues = groups.flatMap((g) => g.issues);
    return computeIssueFilterCounts(allIssues);
  }, [groups]);

  const visibleGroups = useMemo<ProjectIssueGroup[]>(() => {
    if (!filters.length) return groups;

    return groups
      .map((group) => ({
        project: group.project,
        issues: filterIssuesByChips(group.issues, filters),
      }))
      .filter((group) => group.issues.length > 0);
  }, [groups, filters]);

  const allVisibleIssues = useMemo<ProjectTask[]>(() => {
    return visibleGroups.flatMap((group) => group.issues);
  }, [visibleGroups]);

  const openCreateIssue = (context?: CreateIssueContext) => {
    setEditingIssue(undefined);
    setCreateContext(context);
    setIsCreateIssueOpen(true);
  };

  const openEditIssue = (issue: ProjectTask) => {
    setEditingIssue(issue);
    setCreateContext(undefined);
    setIsCreateIssueOpen(true);
  };

  const handleIssueCreated = (issue: ProjectTask) => {
    setGroups((prev) => {
      const projectExists = prev.some((g) => g.project.id === issue.projectId);
      const project = projects.find((p) => p.id === issue.projectId);

      const ensureGroup = (current: ProjectIssueGroup[]): ProjectIssueGroup[] => {
        if (projectExists || !project) return current;
        const details = getProjectDetailsById(project.id);
        const existingIssues = getProjectTasks(details);
        return [{ project, issues: [...existingIssues, issue] }, ...current];
      };

      const next = prev.map((group) => {
        if (group.project.id !== issue.projectId) return group;
        return {
          ...group,
          issues: [...group.issues, issue],
        };
      });

      return ensureGroup(next);
    });
  };

  const toggleIssue = (issueId: string) => {
    setGroups((prev) =>
      prev.map((group) => ({
        ...group,
        issues: group.issues.map((issue) =>
          issue.id === issueId
            ? {
                ...issue,
                status: issue.status === "done" ? "todo" : "done",
              }
            : issue,
        ),
      })),
    );
  };

  const changeIssueTag = (issueId: string, tagLabel?: string) => {
    setGroups((prev) =>
      prev.map((group) => ({
        ...group,
        issues: group.issues.map((issue) =>
          issue.id === issueId
            ? {
                ...issue,
                tag: tagLabel,
              }
            : issue,
        ),
      })),
    );
  };

  const moveIssueDate = (issueId: string, newDate: Date) => {
    setGroups((prev) =>
      prev.map((group) => ({
        ...group,
        issues: group.issues.map((issue) =>
          issue.id === issueId
            ? {
                ...issue,
                startDate: newDate,
              }
            : issue,
        ),
      })),
    );
  };

  const handleIssueUpdated = (updated: ProjectTask) => {
    setGroups((prev) =>
      prev.map((group) =>
        group.project.id === updated.projectId
          ? {
              ...group,
              issues: group.issues.map((issue) => (issue.id === updated.id ? updated : issue)),
            }
          : group,
      ),
    );
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const activeGroupIndex = groups.findIndex((group) => group.issues.some((issue) => issue.id === active.id));

    if (activeGroupIndex === -1) return;

    const activeGroup = groups[activeGroupIndex];

    const overGroupIndex = groups.findIndex((group) => group.issues.some((issue) => issue.id === over.id));

    if (overGroupIndex === -1) return;

    if (activeGroupIndex !== overGroupIndex) return;

    const activeIndex = activeGroup.issues.findIndex((issue) => issue.id === active.id);
    const overIndex = activeGroup.issues.findIndex((issue) => issue.id === over.id);

    if (activeIndex === -1 || overIndex === -1) return;

    const reorderedIssues = arrayMove(activeGroup.issues, activeIndex, overIndex);

    setGroups((prev) =>
      prev.map((group, index) => (index === activeGroupIndex ? { ...group, issues: reorderedIssues } : group)),
    );
  };

  if (!visibleGroups.length) {
    return (
      <div className="flex flex-1 flex-col min-h-0 bg-background mx-2 my-2 border border-border rounded-lg min-w-0">
        <div className="flex items-center justify-between px-4 py-4 border-b border-border/70">
          <div className="space-y-1">
            <h1 className="text-lg font-semibold tracking-tight">Issues</h1>
            <p className="text-xs text-muted-foreground">No issues available yet.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col min-h-0 bg-background mx-2 my-2 border border-border rounded-lg min-w-0">
      <header className="flex flex-col border-b border-border/40">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/70">
          <div className="flex items-center gap-3">
            <SidebarTrigger className="h-8 w-8 rounded-lg hover:bg-accent text-muted-foreground" />
            <p className="text-base font-medium text-foreground">Issues</p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={() => openCreateIssue()}>
              <Plus className="mr-1.5 h-4 w-4" />
              New Issue
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between px-4 pb-3 pt-3">
          <div className="flex items-center gap-2">
            <FilterPopover initialChips={filters} onApply={setFilters} onClear={() => setFilters([])} counts={counts} />
            <ChipOverflow
              chips={filters}
              onRemove={(key, value) =>
                setFilters((prev) => prev.filter((chip) => !(chip.key === key && chip.value === value)))
              }
              maxVisible={6}
            />
          </div>
          <div className="flex items-center gap-2">
            <ViewOptionsPopover options={viewOptions} onChange={setViewOptions} allowedViewTypes={["list", "board"]} />
            <div className="relative">
              <div className="relative">
                <Button className="h-8 gap-2 shadow-sm rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 relative z-10 px-3">
                  <Sparkle className="h-4 w-4" weight="fill" />
                  Ask AI
                </Button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 min-h-0 space-y-4 overflow-y-auto px-4 py-4">
        {viewOptions.viewType === "list" && (
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <ProjectIssueListView
              groups={visibleGroups}
              onToggleIssue={toggleIssue}
              onAddIssue={(context) => openCreateIssue(context)}
            />
          </DndContext>
        )}
        {viewOptions.viewType === "board" && (
          <IssueWeekBoardView
            issues={allVisibleIssues}
            onAddIssue={(context) => openCreateIssue(context)}
            onToggleIssue={toggleIssue}
            onChangeTag={changeIssueTag}
            onMoveIssueDate={moveIssueDate}
            onOpenIssue={openEditIssue}
          />
        )}
      </div>

      <IssueQuickCreateModal
        open={isCreateIssueOpen}
        onClose={() => {
          setIsCreateIssueOpen(false);
          setEditingIssue(undefined);
          setCreateContext(undefined);
        }}
        context={editingIssue ? undefined : createContext}
        onIssueCreated={handleIssueCreated}
        editingIssue={editingIssue}
        onIssueUpdated={handleIssueUpdated}
      />
    </div>
  );
}
