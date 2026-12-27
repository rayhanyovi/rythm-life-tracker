"use client";

import { useDeferredValue, useState } from "react";
import { Plus, Search } from "lucide-react";

import { EmptyState } from "@/components/app/empty-state";
import {
  AttributeFilter,
  FilterBar,
  FilterSelect,
  FilterToggle,
} from "@/components/app/filters";
import { PageHeader, SectionHeading } from "@/components/app/page-header";
import { QueryView } from "@/components/app/query-view";
import { TaskSheet } from "@/components/lists/task-sheet";
import { AttributeLabel } from "@/components/tasks/attribute-label";
import { useTaskComposer } from "@/components/tasks/task-composer";
import { TaskList, TaskRow } from "@/components/tasks/task-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTasks } from "@/hooks/queries";
import { useDetail } from "@/hooks/use-detail";
import type { TaskRecord } from "@/lib/api-types";
import { CADENCE_LABELS, formatDateKey, getCadenceLabel } from "@/lib/format";

/** One filter for both fields: a to-do is a task without a cadence. */
const TYPE_OPTIONS = [
  ...Object.entries(CADENCE_LABELS).map(([value, label]) => ({
    label,
    value: `cadence=${value}`,
  })),
  { label: "To-do", value: "taskKind=TODO" },
];

function getTypeFilter(type: string): Record<string, string> {
  return Object.fromEntries(new URLSearchParams(type));
}

function describeSchedule(task: TaskRecord) {
  if (!task.isActive) {
    return "Inactive";
  }

  return task.dueDate
    ? `Due ${formatDateKey(task.dueDate)}`
    : getCadenceLabel(task.cadence);
}

export function ListsScreen() {
  const { createTask } = useTaskComposer();
  const [search, setSearch] = useState("");
  const [attributeId, setAttributeId] = useState("");
  const [type, setType] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const deferredSearch = useDeferredValue(search);
  const tasks = useTasks({
    attributeId,
    includeInactive,
    search: deferredSearch,
    ...getTypeFilter(type),
  });
  const detail = useDetail<TaskRecord>();
  const isFiltered = Boolean(search || attributeId || type);

  return (
    <>
      <PageHeader
        title="Lists"
        description="Every task you keep, by attribute."
        actions={
          <Button className="max-md:hidden" onClick={createTask}>
            <Plus />
            New task
          </Button>
        }
      />
      <FilterBar>
        <div className="relative w-full sm:w-52">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search tasks"
            placeholder="Search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="h-9 pl-9"
          />
        </div>
        <AttributeFilter value={attributeId} onChange={setAttributeId} />
        <FilterSelect
          label="Filter by type"
          allLabel="All types"
          options={TYPE_OPTIONS}
          value={type}
          onChange={setType}
        />
        <FilterToggle value={includeInactive} onChange={setIncludeInactive}>
          Show inactive
        </FilterToggle>
      </FilterBar>
      <QueryView query={tasks}>
        {(data) =>
          data.tasks.length === 0 ? (
            <EmptyState
              title={isFiltered ? "No matches" : "No tasks yet"}
              action={
                isFiltered ? null : <Button onClick={createTask}>New task</Button>
              }
            >
              {isFiltered
                ? "Try another word or fewer filters."
                : "Add the things you want to keep coming back to."}
            </EmptyState>
          ) : (
            <div className="space-y-10">
              {[...Map.groupBy(data.tasks, (task) => task.attributeName)].map(
                ([attributeName, group]) => (
                  <section key={attributeName}>
                    <SectionHeading aside={group.length}>
                      <AttributeLabel name={attributeName} />
                    </SectionHeading>
                    <TaskList>
                      {group.map((task) => (
                        <TaskRow
                          key={task.id}
                          title={task.title}
                          isDimmed={!task.isActive}
                          onOpen={() => detail.open(task)}
                          meta={
                            task.description ? (
                              <span className="truncate">{task.description}</span>
                            ) : null
                          }
                          trailing={
                            <span className="text-[13px] whitespace-nowrap text-muted-foreground">
                              {describeSchedule(task)}
                            </span>
                          }
                        />
                      ))}
                    </TaskList>
                  </section>
                ),
              )}
            </div>
          )
        }
      </QueryView>
      <TaskSheet detail={detail} />
    </>
  );
}
