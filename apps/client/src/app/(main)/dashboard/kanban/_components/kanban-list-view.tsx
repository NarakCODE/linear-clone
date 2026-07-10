"use client";

import * as React from "react";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  Calendar01Icon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  Delete01Icon,
  Flag01Icon,
  HashtagIcon,
  MoreHorizontalIcon,
  ProgressIcon,
  Task01Icon,
  Upload01Icon,
  UserIcon,
  UserMultipleIcon,
} from "@hugeicons/core-free-icons";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { UserAvatar } from "@/components/user-avatar";
import { cn } from "@/lib/utils";

import { columns, tagTones } from "./data";
import type { BoardState, Task, TaskPriority } from "./types";

const priorityBadgeConfig: Record<
  TaskPriority,
  { variant: "destructive" | "secondary"; className: string }
> = {
  High: {
    variant: "destructive",
    className: "border-transparent",
  },
  Low: {
    variant: "secondary",
    className: "bg-slate-500/10 text-slate-700 dark:bg-slate-500/15 dark:text-slate-300",
  },
  Medium: {
    variant: "secondary",
    className: "bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  },
};

interface KanbanListViewProps {
  board: BoardState;
}

export function KanbanListView({ board }: KanbanListViewProps) {
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const allTasks = columns.flatMap((column) =>
    board[column.id].map((task) => ({ ...task, columnId: column.id, columnTitle: column.title })),
  );

  const ownerOptions = React.useMemo(() => {
    const seen = new Set<string>();
    return allTasks
      .filter((t) => {
        if (seen.has(t.owner.name)) return false;
        seen.add(t.owner.name);
        return true;
      })
      .map((t) => t.owner.name);
  }, [allTasks]);

  const allSelected = allTasks.length > 0 && allTasks.every((t) => selectedIds.has(t.id));
  const someSelected = allTasks.some((t) => selectedIds.has(t.id)) && !allSelected;

  function toggleAll() {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(allTasks.map((t) => t.id)));
    }
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  if (allTasks.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-muted-foreground text-sm">No tasks found</p>
      </div>
    );
  }

  return (
    <div className="scrollbar-thin flex min-h-0 flex-1 flex-col overflow-auto rounded-xl bg-card ring-1 ring-foreground/5 dark:ring-foreground/10 [scrollbar-color:var(--border)_transparent] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:h-1">
      <Table>
        <TableHeader className="sticky top-0 z-10 bg-card/70 backdrop-blur-sm after:absolute after:inset-x-0 after:bottom-0 after:border-b after:border-border [&_tr]:border-y">
          <TableRow>
            <TableHead className="w-10">
              <Checkbox
                aria-label="Select all"
                checked={allSelected}
                data-state={someSelected ? "indeterminate" : undefined}
                onCheckedChange={toggleAll}
              />
            </TableHead>
            <TableHead className="w-16 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <HugeiconsIcon icon={HashtagIcon} className="size-4" />
                <span className="sr-only">ID</span>
              </span>
            </TableHead>
            <TableHead className="font-medium">
              <span className="inline-flex items-center gap-1.5">
                <HugeiconsIcon icon={Task01Icon} className="size-4" />
                Task
              </span>
            </TableHead>
            <TableHead className="font-medium">
              <span className="inline-flex items-center gap-1.5">
                <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" />
                Status
              </span>
            </TableHead>
            <TableHead className="font-medium">
              <span className="inline-flex items-center gap-1.5">
                <HugeiconsIcon icon={Flag01Icon} className="size-4" />
                Priority
              </span>
            </TableHead>
            <TableHead className="font-medium">
              <span className="inline-flex items-center gap-1.5">
                <HugeiconsIcon icon={UserMultipleIcon} className="size-4" />
                Team
              </span>
            </TableHead>
            <TableHead className="font-medium">
              <span className="inline-flex items-center gap-1.5">
                <HugeiconsIcon icon={Calendar01Icon} className="size-4" />
                Due Date
              </span>
            </TableHead>
            <TableHead className="font-medium">
              <span className="inline-flex items-center gap-1.5">
                <HugeiconsIcon icon={ProgressIcon} className="size-4" />
                Progress
              </span>
            </TableHead>
            <TableHead className="font-medium">
              <span className="inline-flex items-center gap-1.5">
                <HugeiconsIcon icon={UserIcon} className="size-4" />
                Owner
              </span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="**:data-[slot='table-row']:hover:bg-transparent">
          {allTasks.map((task, index) => (
            <TableRow key={task.id}>
              <TableCell>
                <Checkbox
                  aria-label={`Select ${task.title}`}
                  checked={selectedIds.has(task.id)}
                  onCheckedChange={() => toggleOne(task.id)}
                />
              </TableCell>
              <TableCell className="font-medium text-muted-foreground">
                {index + 1}
              </TableCell>
              <TableCell>
                <div className="flex flex-col">
                  <span className="font-medium text-sm">{task.title}</span>
                  <span className="line-clamp-1 text-muted-foreground text-xs">{task.description}</span>
                </div>
              </TableCell>
              <TableCell>
                <TaskStatusBadge columnTitle={task.columnTitle} />
              </TableCell>
              <TableCell>
                <Badge
                  variant={priorityBadgeConfig[task.priority].variant}
                  className={cn(
                    "rounded-md border-transparent px-2 font-medium",
                    priorityBadgeConfig[task.priority].className,
                  )}
                >
                  {task.priority}
                </Badge>
              </TableCell>
              <TableCell>
                <Badge
                  variant="secondary"
                  className={cn("rounded-md border-transparent px-2 font-medium", tagTones[task.team])}
                >
                  {task.team}
                </Badge>
              </TableCell>
              <TableCell>
                <span className="inline-flex items-center gap-1.5 text-muted-foreground text-sm tabular-nums">
                  <HugeiconsIcon icon={Calendar01Icon} className="size-3" />
                  {task.dueDate}
                </span>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <Progress value={task.progress} className="h-1.5 w-20" />
                  <span className="text-muted-foreground text-xs tabular-nums">{task.progress}%</span>
                </div>
              </TableCell>
              <TableCell>
                <div className="inline-flex min-w-0 items-center gap-2">
                  <UserAvatar seed={task.owner.name} size={20} />
                  <span className="truncate text-muted-foreground text-sm">{task.owner.name}</span>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {selectedIds.size > 0 && (
        <div className="sticky bottom-0 z-20 flex items-center gap-3 border-t border-border bg-card px-4 py-2">
          <span className="font-medium text-sm">{selectedIds.size} selected</span>
          <div className="ml-auto flex items-center gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" />
                  Status
                  <HugeiconsIcon icon={ArrowDown01Icon} className="size-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuGroup>
                  {columns.map((col) => (
                    <DropdownMenuItem key={col.id}>
                      {col.title}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <HugeiconsIcon icon={UserMultipleIcon} className="size-4" />
                  Assign
                  <HugeiconsIcon icon={ArrowDown01Icon} className="size-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuGroup>
                  {ownerOptions.map((name) => (
                    <DropdownMenuItem key={name}>
                      {name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-1.5">
                  <HugeiconsIcon icon={Flag01Icon} className="size-4" />
                  Priority
                  <HugeiconsIcon icon={ArrowDown01Icon} className="size-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-36">
                <DropdownMenuGroup>
                  {(["High", "Medium", "Low"] as TaskPriority[]).map((priority) => (
                    <DropdownMenuItem key={priority}>
                      {priority}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm">
                  <HugeiconsIcon icon={MoreHorizontalIcon} className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <HugeiconsIcon icon={Upload01Icon} className="size-4" />
                    Export
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive">
                    <HugeiconsIcon icon={Delete01Icon} className="size-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="ghost" size="icon-sm" onClick={() => setSelectedIds(new Set())}>
              <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
            </Button>
          </div>
        </div>
      )}

      <div className="sticky bottom-0 z-10 flex items-center gap-4 border-t bg-muted/30 px-5 py-2 text-muted-foreground text-xs">
        <span>{selectedIds.size > 0 ? `${selectedIds.size} of ` : ""}{allTasks.length} tasks</span>
        {allTasks.filter((t) => t.columnId === "building").length > 0 && (
          <span>{allTasks.filter((t) => t.columnId === "building").length} building</span>
        )}
        {allTasks.filter((t) => t.priority === "High").length > 0 && (
          <span>{allTasks.filter((t) => t.priority === "High").length} high</span>
        )}
      </div>
    </div>
  );
}

function TaskStatusBadge({ columnTitle }: { columnTitle: string }) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "rounded-sm px-1.5 py-0.5",
        columnTitle === "Building" && "bg-sky-500/10 text-sky-600 dark:text-sky-400",
        columnTitle === "QA" && "bg-amber-500/10 text-amber-600 dark:text-amber-400",
        columnTitle === "Shipped" && "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        !["Building", "QA", "Shipped"].includes(columnTitle) && "bg-muted text-muted-foreground",
      )}
    >
      {columnTitle}
    </Badge>
  );
}
