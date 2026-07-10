"use client";

import {
  CalendarBlank,
  ChartBar,
  Check,
  Folder,
  Hash,
  ListChecks,
  Tag,
  UsersThree,
  X,
} from "@phosphor-icons/react/dist/ssr";
import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ProjectDescriptionEditor } from "@/components/project-wizard/ProjectDescriptionEditor";
import { DatePicker, GenericPicker } from "@/components/project-wizard/steps/StepQuickCreate";
import { QuickCreateModalLayout } from "@/components/QuickCreateModalLayout";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { getAvatarUrl } from "@/lib/assets/avatars";
import type { ProjectTask, User } from "@/lib/data/project-details";
import { type Project, projects } from "@/lib/data/projects";

export type CreateIssueContext = {
  teamId?: string;
  projectId?: string;
};

interface IssueQuickCreateModalProps {
  open: boolean;
  onClose: () => void;
  context?: CreateIssueContext;
  onIssueCreated?: (issue: ProjectTask) => void;
  editingIssue?: ProjectTask;
  onIssueUpdated?: (issue: ProjectTask) => void;
}

type StatusOption = {
  id: string;
  label: string;
  color: string;
  type: "backlog" | "started" | "completed" | "canceled";
};

type AssigneeOption = {
  id: string;
  name: string;
};

type PriorityOption = {
  id: "none" | "low" | "medium" | "high" | "urgent";
  label: string;
};

export type LabelOption = {
  id: string;
  label: string;
  color: string;
};

type CycleOption = {
  id: string;
  label: string;
};

type TeamOption = {
  id: string;
  label: string;
};

const TEAM_OPTIONS: TeamOption[] = [
  { id: "team-eng", label: "Engineering" },
  { id: "team-product", label: "Product" },
  { id: "team-design", label: "Design" },
  { id: "team-ops", label: "Operations" },
];

const STATUS_OPTIONS: StatusOption[] = [
  { id: "backlog", label: "Backlog", color: "bg-slate-400", type: "backlog" },
  { id: "triage", label: "Triage", color: "bg-purple-500", type: "backlog" },
  {
    id: "in-progress",
    label: "In Progress",
    color: "bg-amber-400",
    type: "started",
  },
  {
    id: "in-review",
    label: "In Review",
    color: "bg-blue-500",
    type: "started",
  },
  { id: "done", label: "Done", color: "bg-emerald-500", type: "completed" },
  {
    id: "canceled",
    label: "Canceled",
    color: "bg-slate-400",
    type: "canceled",
  },
];

const ASSIGNEE_OPTIONS: AssigneeOption[] = [
  { id: "jason-duong", name: "Jason Duong" },
  { id: "hp", name: "HP" },
  { id: "qa", name: "QA" },
  { id: "pm", name: "PM" },
  { id: "unassigned", name: "Unassigned" },
];

const PRIORITY_OPTIONS: PriorityOption[] = [
  { id: "none", label: "No priority" },
  { id: "urgent", label: "Urgent" },
  { id: "high", label: "High" },
  { id: "medium", label: "Medium" },
  { id: "low", label: "Low" },
];

export const LABEL_OPTIONS: LabelOption[] = [
  { id: "bug", label: "Bug", color: "var(--color-red-500)" },
  { id: "feature", label: "Feature", color: "var(--color-blue-500)" },
  { id: "improvement", label: "Improvement", color: "var(--color-purple-500)" },
  { id: "docs", label: "Documentation", color: "var(--color-green-500)" },
  { id: "design", label: "Design", color: "var(--color-pink-500)" },
  { id: "performance", label: "Performance", color: "var(--color-orange-500)" },
];

const CYCLE_OPTIONS: CycleOption[] = [
  { id: "cycle-current", label: "Sprint 12 (current)" },
  { id: "cycle-next", label: "Sprint 13 (next)" },
  { id: "cycle-backlog", label: "Backlog" },
  { id: "none", label: "No cycle" },
];

function toUser(option: AssigneeOption | undefined): User | undefined {
  if (!option || option.id === "unassigned") return undefined;
  return {
    id: option.id,
    name: option.name,
    avatarUrl: getAvatarUrl(option.name),
  };
}

export function IssueQuickCreateModal({
  open,
  onClose,
  context,
  onIssueCreated,
  editingIssue,
  onIssueUpdated,
}: IssueQuickCreateModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState<string | undefined>(undefined);
  const [createMore, setCreateMore] = useState(false);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

  const [teamId, setTeamId] = useState<string | undefined>(undefined);
  const [projectId, setProjectId] = useState<string | undefined>(undefined);

  const [assignee, setAssignee] = useState<AssigneeOption>(ASSIGNEE_OPTIONS[4]);
  const [status, setStatus] = useState<StatusOption>(STATUS_OPTIONS[0]);
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [priority, setPriority] = useState<PriorityOption>(PRIORITY_OPTIONS[0]);
  const [selectedLabels, setSelectedLabels] = useState<LabelOption[]>([]);
  const [cycle, setCycle] = useState<CycleOption>(CYCLE_OPTIONS[0]);
  const [estimate, setEstimate] = useState<string>("");
  const [labelsOpen, setLabelsOpen] = useState(false);
  const [cycleOpen, setCycleOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    if (editingIssue) {
      setTeamId(undefined);
      setProjectId(editingIssue.projectId);

      setTitle(editingIssue.name);
      setDescription(editingIssue.description);
      setCreateMore(false);
      setIsDescriptionExpanded(false);

      if (editingIssue.assignee) {
        const assigneeOption = ASSIGNEE_OPTIONS.find((a) => a.name === editingIssue.assignee?.name);
        setAssignee(assigneeOption ?? ASSIGNEE_OPTIONS[4]);
      } else {
        setAssignee(ASSIGNEE_OPTIONS[4]);
      }

      const statusMapping: Record<string, StatusOption | undefined> = {
        todo: STATUS_OPTIONS[0],
        "in-progress": STATUS_OPTIONS[2],
        done: STATUS_OPTIONS[4],
      };
      setStatus(statusMapping[editingIssue.status] ?? STATUS_OPTIONS[0]);

      setDueDate(undefined);

      const priorityOption = editingIssue.priority
        ? PRIORITY_OPTIONS.find((p) => p.id === editingIssue.priority)
        : PRIORITY_OPTIONS[0];
      setPriority(priorityOption ?? PRIORITY_OPTIONS[0]);

      const tagLabel = editingIssue.tag;
      const label = tagLabel ? LABEL_OPTIONS.find((l) => l.label.toLowerCase() === tagLabel.toLowerCase()) : undefined;
      setSelectedLabels(label ? [label] : []);

      setCycle(CYCLE_OPTIONS[0]);
      setEstimate("");

      return;
    }

    setTeamId(context?.teamId);
    setProjectId(context?.projectId);

    setTitle("");
    setDescription(undefined);
    setCreateMore(false);
    setIsDescriptionExpanded(false);
    setAssignee(ASSIGNEE_OPTIONS[4]);
    setStatus(STATUS_OPTIONS[0]);
    setDueDate(undefined);
    setPriority(PRIORITY_OPTIONS[0]);
    setSelectedLabels([]);
    setCycle(CYCLE_OPTIONS[0]);
    setEstimate("");
  }, [open, context?.teamId, context?.projectId, editingIssue]);

  const projectOptions = useMemo(() => projects.map((p) => ({ id: p.id, label: p.name })), []);

  const toggleLabel = (label: LabelOption) => {
    setSelectedLabels((prev) => {
      const exists = prev.find((l) => l.id === label.id);
      if (exists) return prev.filter((l) => l.id !== label.id);
      return [...prev, label];
    });
  };

  const handleSubmit = () => {
    if (editingIssue) {
      const effectiveProjectId = projectId ?? editingIssue.projectId;
      const project: Project | undefined = effectiveProjectId
        ? projects.find((p) => p.id === effectiveProjectId)
        : undefined;

      const updatedIssue: ProjectTask = {
        ...editingIssue,
        name: title.trim() || "Untitled issue",
        status: status.id as ProjectTask["status"],
        dueLabel: dueDate ? format(dueDate, "dd/MM/yyyy") : editingIssue.dueLabel,
        assignee: toUser(assignee),
        priority: priority.id === "none" ? undefined : priority.id,
        tag: selectedLabels.length > 0 ? selectedLabels[0].label : undefined,
        description,
        projectId: effectiveProjectId ?? editingIssue.projectId,
        projectName: project?.name ?? editingIssue.projectName,
        workstreamId: editingIssue.workstreamId,
        workstreamName: editingIssue.workstreamName,
      };

      onIssueUpdated?.(updatedIssue);
      toast.success("Issue updated successfully");
      onClose();
      return;
    }

    const effectiveProjectId = projectId ?? projects[0]?.id;
    if (!effectiveProjectId) return;

    const project: Project | undefined = projects.find((p) => p.id === effectiveProjectId);
    if (!project) return;

    const newIssue: ProjectTask = {
      id: `${effectiveProjectId}-issue-${Date.now()}`,
      name: title.trim() || "Untitled issue",
      status: status.id as ProjectTask["status"],
      dueLabel: dueDate ? format(dueDate, "dd/MM/yyyy") : undefined,
      assignee: toUser(assignee),
      priority: priority.id === "none" ? undefined : priority.id,
      tag: selectedLabels.length > 0 ? selectedLabels[0].label : undefined,
      description,
      projectId: effectiveProjectId,
      projectName: project.name,
      workstreamId: `${effectiveProjectId}-ws`,
      workstreamName: "General",
    };

    onIssueCreated?.(newIssue);

    if (createMore) {
      toast.success("Issue created! Ready for another.");
      setTitle("");
      setDescription(undefined);
      setStatus(STATUS_OPTIONS[0]);
      setDueDate(undefined);
      return;
    }

    toast.success("Issue created successfully");
    onClose();
  };

  const teamLabel = TEAM_OPTIONS.find((t) => t.id === teamId)?.label;
  const projectLabel = projectOptions.find((p) => p.id === projectId)?.label;

  return (
    <QuickCreateModalLayout
      open={open}
      onClose={onClose}
      isDescriptionExpanded={isDescriptionExpanded}
      onSubmitShortcut={handleSubmit}
    >
      {/* Context row — Team + Project */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <GenericPicker
            items={TEAM_OPTIONS}
            selectedId={teamId}
            onSelect={(item) => setTeamId(item.id)}
            placeholder="Choose team..."
            renderItem={(item, isSelected) => (
              <div className="flex items-center justify-between w-full gap-2">
                <span>{item.label}</span>
                {isSelected && <Check className="size-4 text-primary" />}
              </div>
            )}
            trigger={
              <button
                type="button"
                className="bg-background flex gap-2 h-7 items-center px-2 py-1 rounded-lg border border-background hover:border-primary/50 transition-colors text-xs disabled:opacity-60"
              >
                <UsersThree className="size-4 text-muted-foreground" />
                <span className="truncate max-w-[160px] font-medium text-foreground">{teamLabel ?? "Choose team"}</span>
              </button>
            }
          />
          <div className="w-2 h-2 bg-muted-foreground/15 rounded-full" />
          <GenericPicker
            items={projectOptions}
            selectedId={projectId}
            onSelect={(item) => setProjectId(item.id)}
            placeholder="Choose project..."
            renderItem={(item, isSelected) => (
              <div className="flex items-center justify-between w-full gap-2">
                <span>{item.label}</span>
                {isSelected && <Check className="size-4 text-primary" />}
              </div>
            )}
            trigger={
              <button
                type="button"
                className="bg-background flex gap-2 h-7 items-center px-2 py-1 rounded-lg border border-background hover:border-primary/50 transition-colors text-xs disabled:opacity-60"
              >
                <Folder className="size-4 text-muted-foreground" />
                <span className="truncate max-w-[160px] font-medium text-foreground">
                  {projectLabel ?? "Choose project"}
                </span>
              </button>
            }
          />
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="h-8 w-8 rounded-full opacity-70 hover:opacity-100"
        >
          <X className="h-4 w-4 text-muted-foreground" />
        </Button>
      </div>

      {/* Title */}
      <div className="flex flex-col gap-2 w-full shrink-0 mt-1">
        <div className="flex gap-1 h-10 items-center w-full">
          <input
            id="issue-create-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Issue title"
            className="w-full font-normal leading-7 text-foreground placeholder:text-muted-foreground text-xl outline-none bg-transparent border-none p-0"
            autoComplete="off"
          />
        </div>
      </div>

      {/* Description */}
      <ProjectDescriptionEditor
        value={description}
        onChange={setDescription}
        onExpandChange={setIsDescriptionExpanded}
        placeholder="Add a description with Markdown, mention people with @, or paste images..."
        showTemplates={false}
      />

      {/* Properties */}
      <div className="flex flex-wrap gap-2.5 items-start w-full shrink-0">
        {/* Status */}
        <GenericPicker
          items={STATUS_OPTIONS}
          onSelect={setStatus}
          selectedId={status.id}
          placeholder="Change status..."
          renderItem={(item, isSelected) => (
            <div className="flex items-center gap-2 w-full">
              <div className={`size-2.5 rounded-full ${item.color}`} />
              <span className="flex-1">{item.label}</span>
              {isSelected && <Check className="size-4 text-primary" />}
            </div>
          )}
          trigger={
            <Button type="button" variant="outline" size={"sm"} aria-haspopup="menu">
              <span className={`size-2.5 rounded-full ${status.color}`} />
              <span className="text-sm font-medium">{status.label}</span>
            </Button>
          }
        />

        {/* Priority */}
        <GenericPicker
          items={PRIORITY_OPTIONS}
          onSelect={setPriority}
          selectedId={priority.id}
          placeholder="Set priority..."
          renderItem={(item, isSelected) => (
            <div className="flex items-center gap-2 w-full">
              <span className="flex-1">{item.label}</span>
              {isSelected && <Check className="size-4 text-primary" />}
            </div>
          )}
          trigger={
            <button
              type="button"
              className="bg-background flex gap-2 h-9 items-center px-3 py-2 rounded-lg border border-border hover:bg-black/5 transition-colors"
            >
              <ChartBar className="size-4 text-muted-foreground" />
              <span className="font-medium text-foreground text-sm leading-5">{priority.label}</span>
            </button>
          }
        />

        {/* Assignee */}
        <GenericPicker
          items={ASSIGNEE_OPTIONS}
          onSelect={setAssignee}
          selectedId={assignee.id}
          placeholder="Assign owner..."
          renderItem={(item, isSelected) => (
            <div className="flex items-center gap-2 w-full">
              <div className="size-5 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                {item.name.charAt(0)}
              </div>
              <span className="flex-1">{item.name}</span>
              {isSelected && <Check className="size-4 text-primary" />}
            </div>
          )}
          trigger={
            <button
              type="button"
              className="bg-background flex gap-2 h-9 items-center px-3 py-2 rounded-lg border border-border hover:bg-black/5 transition-colors"
            >
              <div className="size-4 rounded-full bg-muted flex items-center justify-center text-[10px] font-medium">
                {assignee.id === "unassigned" ? "?" : assignee.name.charAt(0)}
              </div>
              <span className="font-medium text-foreground text-sm leading-5">{assignee.name}</span>
            </button>
          }
        />

        {/* Due date */}
        <DatePicker
          date={dueDate}
          onSelect={setDueDate}
          trigger={
            <button
              type="button"
              className="bg-background flex gap-2 h-9 items-center px-3 py-2 rounded-lg border border-border hover:bg-black/5 transition-colors"
            >
              <CalendarBlank className="size-4 text-muted-foreground" />
              <span className="font-medium text-foreground text-sm leading-5">
                {dueDate ? format(dueDate, "dd/MM/yyyy") : "Due date"}
              </span>
            </button>
          }
        />

        {/* Cycle */}
        <Popover open={cycleOpen} onOpenChange={setCycleOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="bg-background flex items-center justify-center size-9 rounded-lg border border-border hover:bg-black/5 transition-colors"
            >
              <ListChecks className="size-4 text-muted-foreground" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="p-0 w-[240px]" align="start">
            <Command>
              <CommandInput placeholder="Choose cycle..." />
              <CommandList>
                <CommandEmpty>No cycles found.</CommandEmpty>
                <CommandGroup>
                  {CYCLE_OPTIONS.map((item) => {
                    const isSelected = item.id === cycle.id;
                    return (
                      <CommandItem
                        key={item.id}
                        value={item.label}
                        onSelect={() => {
                          setCycle(item);
                          setCycleOpen(false);
                        }}
                        className="cursor-pointer"
                      >
                        <div className="flex items-center gap-2 w-full">
                          <span className="flex-1">{item.label}</span>
                          {isSelected && <Check className="size-4 text-primary" />}
                        </div>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        {/* Labels */}
        <Popover open={labelsOpen} onOpenChange={setLabelsOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className="bg-background flex gap-2 h-9 items-center px-3 py-2 rounded-lg border border-border hover:bg-black/5 transition-colors"
            >
              <Tag className="size-4 text-muted-foreground" />
              <span className="font-medium text-foreground text-sm leading-5">
                {selectedLabels.length > 0
                  ? `${selectedLabels.length} label${selectedLabels.length > 1 ? "s" : ""}`
                  : "Labels"}
              </span>
            </button>
          </PopoverTrigger>
          <PopoverContent className="p-0 w-[240px]" align="start">
            <Command>
              <CommandInput placeholder="Search labels..." />
              <CommandList>
                <CommandEmpty>No labels found.</CommandEmpty>
                <CommandGroup>
                  {LABEL_OPTIONS.map((label) => {
                    const isSelected = selectedLabels.some((l) => l.id === label.id);
                    return (
                      <CommandItem
                        key={label.id}
                        value={label.label}
                        onSelect={() => toggleLabel(label)}
                        className="cursor-pointer"
                      >
                        <div className="flex items-center gap-2 w-full">
                          <div className="size-2.5 rounded-full" style={{ backgroundColor: label.color }} />
                          <span className="flex-1">{label.label}</span>
                          {isSelected && <Check className="size-4 text-primary" />}
                        </div>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        {/* Estimate (story points) */}
        <div className="bg-background flex gap-2 h-9 items-center px-3 py-2 rounded-lg border border-border hover:border-primary/50 transition-colors">
          <Hash className="size-4 text-muted-foreground" />
          <input
            type="number"
            min="0"
            value={estimate}
            onChange={(e) => setEstimate(e.target.value)}
            placeholder="Estimate"
            className="w-14 font-medium text-foreground text-sm leading-5 outline-none bg-transparent border-none p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-auto w-full pt-4 shrink-0">
        <div className="flex items-center gap-1">
          <span className="text-xs text-muted-foreground">
            Press <kbd className="px-1.5 py-0.5 rounded bg-muted text-foreground text-xs font-mono">Ctrl+Enter</kbd> to
            submit
          </span>
        </div>

        <div className="flex items-center gap-4">
          {!editingIssue && (
            <div className="flex items-center gap-2">
              <Switch checked={createMore} onCheckedChange={(value) => setCreateMore(Boolean(value))} />
              <span className="text-sm font-medium text-foreground">Create more</span>
            </div>
          )}

          <Button type="button" onClick={handleSubmit} className="h-10 px-4 rounded-xl">
            {editingIssue ? "Save changes" : "Create Issue"}
          </Button>
        </div>
      </div>
    </QuickCreateModalLayout>
  );
}
