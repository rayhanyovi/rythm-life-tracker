"use client";

import { Check } from "lucide-react";

import { SectionHeading } from "@/components/app/page-header";
import { AttributeLabel } from "@/components/tasks/attribute-label";
import {
  type CompletionDetail,
  CompletionSheet,
} from "@/components/tasks/completion-sheet";
import { TaskList, TaskRow } from "@/components/tasks/task-row";
import { useDetail } from "@/hooks/use-detail";
import type { CalendarDay } from "@/lib/api-types";
import { formatDateKey, formatDay } from "@/lib/format";

export function DayAgenda({
  day,
  todayKey,
}: {
  day: CalendarDay;
  /** Missing when the shown month does not include today. */
  todayKey: string | undefined;
}) {
  const detail = useDetail<CompletionDetail>();
  const label = todayKey ? formatDay(day.date, todayKey) : formatDateKey(day.date);

  return (
    <section aria-live="polite">
      <SectionHeading
        aside={day.totalCount > 0 && `${day.completedCount} of ${day.totalCount} done`}
      >
        {label}
      </SectionHeading>
      {day.items.length === 0 ? (
        <p className="py-4 text-sm text-muted-foreground">
          No recurring tasks on this day.
        </p>
      ) : (
        <TaskList>
          {day.items.map((item) => (
            <TaskRow
              key={item.id}
              title={item.title}
              isDimmed={item.isCompleted}
              onOpen={() =>
                detail.open({
                  ...item,
                  when: `${label}, ${item.isCompleted ? "done" : "not done"}`,
                })
              }
              meta={<AttributeLabel name={item.attributeName} />}
              trailing={
                item.isCompleted ? (
                  <Check aria-label="Done" className="size-4 text-primary" />
                ) : null
              }
            />
          ))}
        </TaskList>
      )}
      <CompletionSheet detail={detail} />
    </section>
  );
}
