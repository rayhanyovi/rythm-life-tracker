"use client";

import { useState } from "react";

import { ProgressSegments } from "@/components/tasks/progress-segments";
import { TaskList } from "@/components/tasks/task-row";
import { TodayTask, type TodayTaskItem } from "@/components/today/today-task";

const BASE = { dueDate: null, isActive: true, note: null };

const EXAMPLES: TodayTaskItem[] = [
  {
    ...BASE,
    title: "Morning walk",
    attributeName: "Health",
    cadence: "DAILY",
    isCompletedNow: true,
    recentPeriods: [true, true, false, true, true, true, true],
  },
  {
    ...BASE,
    title: "Read 10 pages",
    attributeName: "Personal Growth",
    cadence: "DAILY",
    isCompletedNow: false,
    recentPeriods: [false, true, true, false, true, true, false],
  },
  {
    ...BASE,
    title: "Plan the week",
    attributeName: "Career",
    cadence: "WEEKLY",
    isCompletedNow: false,
    recentPeriods: [true, false, true, true, true, true, false],
  },
];

/** A working sample of Today, built from the app's own components. */
export function TodayPreview() {
  const [items, setItems] = useState(EXAMPLES);
  const toggle = (title: string) =>
    setItems((current) =>
      current.map((item) =>
        item.title === title
          ? {
              ...item,
              isCompletedNow: !item.isCompletedNow,
              recentPeriods:
                item.recentPeriods?.with(-1, !item.isCompletedNow) ?? null,
            }
          : item,
      ),
    );

  return (
    <figure className="animate-rise rounded-xl border bg-card p-6 shadow-raised">
      <p className="mb-4 text-xl font-semibold">Today</p>
      <ProgressSegments
        completed={items.filter((item) => item.isCompletedNow).length}
        total={items.length}
      />
      <div className="mt-3">
        <TaskList>
          {items.map((item) => (
            <TodayTask
              key={item.title}
              item={item}
              onOpen={() => toggle(item.title)}
              onToggle={() => toggle(item.title)}
            />
          ))}
        </TaskList>
      </div>
      <figcaption className="mt-3 text-[13px] text-muted-foreground">
        A sample day. Go on, check something off.
      </figcaption>
    </figure>
  );
}
