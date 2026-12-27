"use client";

import { useState } from "react";

import { EmptyState } from "@/components/app/empty-state";
import { AttributeFilter, FilterBar, FilterToggle } from "@/components/app/filters";
import { PageHeader, SectionHeading } from "@/components/app/page-header";
import { QueryView } from "@/components/app/query-view";
import { ProgressSegments } from "@/components/tasks/progress-segments";
import { useTaskComposer } from "@/components/tasks/task-composer";
import { TaskList } from "@/components/tasks/task-row";
import { TodaySheet } from "@/components/today/today-sheet";
import { TodayTask } from "@/components/today/today-task";
import { Button } from "@/components/ui/button";
import { useToggleTask } from "@/hooks/mutations";
import { useToday } from "@/hooks/queries";
import { useDetail } from "@/hooks/use-detail";
import type { TodayItem } from "@/lib/api-types";
import { formatDateKey } from "@/lib/format";

const SECTIONS = [
  { cadence: "DAILY", title: "Every day" },
  { cadence: "WEEKLY", title: "This week" },
  { cadence: "MONTHLY", title: "This month" },
  { cadence: null, title: "To-do" },
] as const;

export function TodayScreen() {
  const [attributeId, setAttributeId] = useState("");
  const [includeInactive, setIncludeInactive] = useState(false);
  const today = useToday({ attributeId, includeInactive });
  const toggleTask = useToggleTask();
  const detail = useDetail<string>();

  return (
    <>
      <PageHeader
        title="Today"
        description={
          today.data
            ? formatDateKey(today.data.date, {
                weekday: "long",
                day: "numeric",
                month: "long",
              })
            : "\u00a0"
        }
      />
      <QueryView query={today}>
        {({ items }) => (
          <>
            {items.length > 0 ? <TodayProgress items={items} /> : null}
            <FilterBar>
              <AttributeFilter value={attributeId} onChange={setAttributeId} />
              <FilterToggle value={includeInactive} onChange={setIncludeInactive}>
                Show inactive
              </FilterToggle>
            </FilterBar>
            {items.length === 0 ? <TodayEmpty isFiltered={Boolean(attributeId)} /> : null}
            <div className="space-y-10">
              {SECTIONS.map(({ cadence, title }) => (
                <TodaySection
                  key={title}
                  title={title}
                  items={items.filter((item) => item.cadence === cadence)}
                  onOpen={(item) => detail.open(item.taskId)}
                  onToggle={({ taskId }, isCompleted) =>
                    toggleTask.mutate({ isCompleted, taskId })
                  }
                />
              ))}
            </div>
            <TodaySheet
              isOpen={detail.isOpen}
              item={items.find(({ taskId }) => taskId === detail.value) ?? null}
              onClose={detail.close}
            />
          </>
        )}
      </QueryView>
    </>
  );
}

function TodayProgress({ items }: { items: TodayItem[] }) {
  const completed = items.filter((item) => item.isCompletedNow).length;

  return (
    <div className="mb-8 space-y-2.5">
      <ProgressSegments completed={completed} total={items.length} />
      <p className="text-sm text-muted-foreground tabular-nums">
        {completed === items.length
          ? "All done. Enjoy the rest of your day."
          : `${completed} of ${items.length} done`}
      </p>
    </div>
  );
}

function TodaySection({
  items,
  onOpen,
  onToggle,
  title,
}: {
  items: TodayItem[];
  onOpen: (item: TodayItem) => void;
  onToggle: (item: TodayItem, isCompleted: boolean) => void;
  title: string;
}) {
  const remaining = items.filter((item) => !item.isCompletedNow).length;

  if (items.length === 0) {
    return null;
  }

  return (
    <section>
      <SectionHeading aside={remaining > 0 ? `${remaining} left` : "Done"}>
        {title}
      </SectionHeading>
      <TaskList>
        {items.map((item) => (
          <TodayTask
            key={item.taskId}
            item={item}
            onOpen={() => onOpen(item)}
            onToggle={(isCompleted) => onToggle(item, isCompleted)}
          />
        ))}
      </TaskList>
    </section>
  );
}

function TodayEmpty({ isFiltered }: { isFiltered: boolean }) {
  const { createTask } = useTaskComposer();

  return isFiltered ? (
    <EmptyState title="Nothing here today">
      No task in this attribute is due right now.
    </EmptyState>
  ) : (
    <EmptyState
      title="Start with one small thing"
      action={<Button onClick={createTask}>Add your first task</Button>}
    >
      Pick something you want to do every day, week or month. It will show up
      here when it is due.
    </EmptyState>
  );
}
