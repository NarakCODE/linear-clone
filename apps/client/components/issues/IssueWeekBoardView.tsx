"use client";

import {
  closestCorners,
  DndContext,
  type DragEndEvent,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CalendarBlank, CaretLeft, CaretRight, Plus } from "@phosphor-icons/react/dist/ssr";
import { addDays, addWeeks, format, isSameDay, startOfWeek } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { IssueBoardCard } from "@/components/issues/IssueBoardCard";
import type { CreateIssueContext } from "@/components/issues/IssueQuickCreateModal";
import { Button } from "@/components/ui/button";
import type { ProjectTask } from "@/lib/data/project-details";
import { cn } from "@/lib/utils";

type DayColumn = {
  date: Date;
  issues: ProjectTask[];
  total: number;
  done: number;
};

type IssueWeekBoardViewProps = {
  issues: ProjectTask[];
  onAddIssue?: (context?: CreateIssueContext) => void;
  onToggleIssue?: (issueId: string) => void;
  onChangeTag?: (issueId: string, tagLabel?: string) => void;
  onMoveIssueDate?: (issueId: string, newDate: Date) => void;
  onOpenIssue?: (issue: ProjectTask) => void;
};

export function IssueWeekBoardView({
  issues,
  onAddIssue,
  onToggleIssue,
  onChangeTag,
  onMoveIssueDate,
  onOpenIssue,
}: IssueWeekBoardViewProps) {
  const [currentWeekStart, setCurrentWeekStart] = useState(
    () => startOfWeek(new Date(), { weekStartsOn: 1 }),
  );
  const [showWeekend, setShowWeekend] = useState(false);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 4 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { distance: 8 },
    }),
  );

  const today = useMemo(() => new Date(), []);

  const getDayKey = (date: Date) => format(date, "yyyy-MM-dd");

  const weekColumns = useMemo(() => {
    const columns: DayColumn[] = [];
    const daysToShow = showWeekend ? 7 : 5;

    for (let i = 0; i < daysToShow; i++) {
      const date = addDays(currentWeekStart, i);
      const dayIssues = issues.filter((issue) => issue.startDate && isSameDay(issue.startDate, date));
      const total = dayIssues.length;
      const done = dayIssues.filter((i) => i.status === "done").length;

      columns.push({
        date,
        issues: dayIssues,
        total,
        done,
      });
    }

    return columns;
  }, [issues, currentWeekStart, showWeekend]);

  const weekRangeLabel = useMemo(() => {
    const start = currentWeekStart;
    const end = addDays(start, 6);
    return `${format(start, "MMM d")} – ${format(end, "MMM d, yyyy")}`;
  }, [currentWeekStart]);

  const handlePrevWeek = () => {
    setCurrentWeekStart((prev) => addWeeks(prev, -1));
  };

  const handleNextWeek = () => {
    setCurrentWeekStart((prev) => addWeeks(prev, 1));
  };

  const handleToday = () => {
    setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));
  };

  const handleToggleWeekend = () => {
    setShowWeekend((prev) => !prev);
  };

  const [columnOrder, setColumnOrder] = useState<Record<string, string[]>>({});

  const dayKeys = useMemo(() => weekColumns.map((c) => getDayKey(c.date)), [weekColumns, getDayKey]);

  const [activeIssue, setActiveIssue] = useState<ProjectTask | undefined>(undefined);

  useEffect(() => {
    setColumnOrder((prev) => {
      const next: Record<string, string[]> = {};

      for (const column of weekColumns) {
        const key = getDayKey(column.date);
        const existing = prev[key] ?? [];
        const issueIds = column.issues.map((i) => i.id);

        const idSet = new Set(issueIds);
        const ordered: string[] = [
          ...existing.filter((id) => idSet.has(id)),
          ...issueIds.filter((id) => !existing.includes(id)),
        ];

        next[key] = ordered;
      }

      return next;
    });
  }, [weekColumns, getDayKey]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveIssue(undefined);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const activeDay = active.data.current?.dayKey as string | undefined;
    let overDay = over.data.current?.dayKey as string | undefined;
    if (!overDay && dayKeys.includes(overId)) {
      overDay = overId;
    }

    if (!activeDay || !overDay) return;

    if (activeDay === overDay) {
      setColumnOrder((prev) => {
        const current = prev[activeDay] ?? [];
        const oldIndex = current.indexOf(activeId);
        const newIndex = current.indexOf(overId);
        if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return prev;
        return {
          ...prev,
          [activeDay]: arrayMove(current, oldIndex, newIndex),
        };
      });
      return;
    }

    const targetColumn = weekColumns.find((col) => getDayKey(col.date) === overDay);
    if (!targetColumn) return;

    setColumnOrder((prev) => {
      const source = prev[activeDay] ?? [];
      const target = prev[overDay] ?? [];

      const nextSource = source.filter((id) => id !== activeId);
      const nextTarget = target.includes(activeId) ? target : [...target, activeId];

      return {
        ...prev,
        [activeDay]: nextSource,
        [overDay!]: nextTarget,
      };
    });

    onMoveIssueDate?.(activeId, targetColumn.date);
  };

  return (
    <div className="flex flex-col h-full space-y-6">
      {/* Board Header */}
      <div className="flex items-center justify-between px-4 flex-shrink-0">
        <div className="flex items-center gap-2">
          <CalendarBlank className="h-4 w-4" />
          <span className="text-sm font-medium">{weekRangeLabel}</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-md"
            onClick={handlePrevWeek}
            aria-label="Previous week"
          >
            <CaretLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" className="h-8 px-3" onClick={handleToday}>
            Today
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 rounded-md"
            onClick={handleNextWeek}
            aria-label="Next week"
          >
            <CaretRight className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" className="h-8 px-3" onClick={handleToggleWeekend}>
            {showWeekend ? "Hide weekend" : "Show weekend"}
          </Button>
        </div>
      </div>

      {/* Columns */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={({ active }) => {
          const id = String(active.id);
          const map = new Map(issues.map((i) => [i.id, i]));
          setActiveIssue(map.get(id));
        }}
        onDragEnd={handleDragEnd}
      >
        <div className="overflow-x-auto flex-1 min-h-0">
          <div className="flex gap-4 px-4 pb-4 min-w-max">
            {weekColumns.map((column) => {
              const dayKey = getDayKey(column.date);
              const orderedIds = columnOrder[dayKey] ?? column.issues.map((i) => i.id);
              const issueMap = new Map(column.issues.map((i) => [i.id, i]));
              const orderedIssues = orderedIds.map((id) => issueMap.get(id)).filter((i): i is ProjectTask => Boolean(i));

              return (
                <DayColumnDroppable
                  key={column.date.getTime()}
                  dayKey={dayKey}
                  date={column.date}
                  today={today}
                  done={column.done}
                  total={column.total}
                  orderedIds={orderedIds}
                  orderedIssues={orderedIssues}
                  onAddIssue={onAddIssue}
                  onToggleIssue={onToggleIssue}
                  onOpenIssue={onOpenIssue}
                  onChangeTag={onChangeTag}
                />
              );
            })}
          </div>
        </div>

        <DragOverlay>
          {activeIssue ? (
            <IssueBoardCard
              issue={activeIssue}
              variant={activeIssue.status === "done" ? "completed" : "default"}
              onToggle={() => onToggleIssue?.(activeIssue.id)}
              onOpen={() => onOpenIssue?.(activeIssue)}
              onChangeTag={(tagLabel) => onChangeTag?.(activeIssue.id, tagLabel)}
            />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

type DayColumnDroppableProps = {
  dayKey: string;
  date: Date;
  today: Date;
  done: number;
  total: number;
  orderedIds: string[];
  orderedIssues: ProjectTask[];
  onAddIssue?: (context?: CreateIssueContext) => void;
  onToggleIssue?: (issueId: string) => void;
  onOpenIssue?: (issue: ProjectTask) => void;
  onChangeTag?: (issueId: string, tagLabel?: string) => void;
};

function DayColumnDroppable({
  dayKey,
  date,
  today,
  done,
  total,
  orderedIds,
  orderedIssues,
  onAddIssue,
  onToggleIssue,
  onOpenIssue,
  onChangeTag,
}: DayColumnDroppableProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: dayKey,
    data: { dayKey },
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex-shrink-0 rounded-2xl border border-muted bg-muted p-3 space-y-3 min-h-[400px] w-80 transition-colors",
        isSameDay(date, today) && "border-primary bg-muted",
        isOver && "border-primary/80 bg-muted",
      )}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between">
        <span className={cn("text-sm font-medium", isSameDay(date, today) && "text-primary")}>
          {format(date, "d EEE").toUpperCase()}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {done}/{total}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 rounded-lg"
            onClick={() =>
              onAddIssue?.({
                /* TODO: add date context */
              })
            }
            aria-label="Add issue"
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Column Content */}
      <SortableContext items={orderedIds} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {orderedIssues.length === 0 ? (
            <IssueBoardCard variant="empty" />
          ) : (
            orderedIssues.map((issue) => (
              <SortableIssueCard
                key={issue.id}
                issue={issue}
                dayKey={dayKey}
                onToggle={onToggleIssue}
                onOpen={onOpenIssue}
                onChangeTag={onChangeTag}
              />
            ))
          )}
          {/* Add issue button at bottom */}
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start"
            onClick={() =>
              onAddIssue?.({
                /* TODO: add date context */
              })
            }
          >
            <Plus className="mr-1 h-4 w-4" />
            Add issue
          </Button>
        </div>
      </SortableContext>
    </div>
  );
}

type SortableIssueCardProps = {
  issue: ProjectTask;
  dayKey: string;
  onToggle?: (issueId: string) => void;
  onOpen?: (issue: ProjectTask) => void;
  onChangeTag?: (issueId: string, tagLabel?: string) => void;
};

function SortableIssueCard({ issue, dayKey, onToggle, onOpen, onChangeTag }: SortableIssueCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: issue.id,
    data: { dayKey },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <IssueBoardCard
        issue={issue}
        variant={issue.status === "done" ? "completed" : "default"}
        onToggle={() => onToggle?.(issue.id)}
        onOpen={() => onOpen?.(issue)}
        onChangeTag={(tagLabel) => onChangeTag?.(issue.id, tagLabel)}
      />
    </div>
  );
}
