import { type TaskCompletion, TaskCadence, TaskKind } from "@prisma/client";

import { db } from "@/lib/db";
import { getPeriodKeyForDate } from "@/lib/periods";
import { TASK_ORDER, type TaskWithAttribute } from "@/lib/tasks";

/** Shared by Upcoming and Calendar: both project recurring tasks onto dates. */
export type RecurringCadence = Exclude<TaskCadence, "ONCE">;

type RecurringTask = TaskWithAttribute & { cadence: RecurringCadence };

export type AgendaItem = ReturnType<typeof toAgendaItem>;

const RECURRING_CADENCES: RecurringCadence[] = [
  TaskCadence.DAILY,
  TaskCadence.WEEKLY,
  TaskCadence.MONTHLY,
];

export function isRecurringTask(task: TaskWithAttribute): task is RecurringTask {
  return (
    task.taskKind === TaskKind.RECURRING &&
    task.cadence !== null &&
    task.cadence !== TaskCadence.ONCE
  );
}

function toPeriodId(taskId: string, periodKey: string) {
  return `${taskId}:${periodKey}`;
}

function toAgendaItem(
  task: RecurringTask,
  periodKey: string,
  completion: TaskCompletion | undefined,
) {
  return {
    id: toPeriodId(task.id, periodKey),
    taskId: task.id,
    title: task.title,
    description: task.description,
    attributeId: task.attributeId,
    attributeName: task.attribute.name,
    cadence: task.cadence,
    periodKey,
    completionId: completion?.id ?? null,
    isCompleted: Boolean(completion),
    note: completion?.note ?? null,
  };
}

/**
 * Places tasks on dates, visited in order. Daily tasks land on every date;
 * weekly and monthly ones only on the first visited date of each period.
 */
export function createAgendaProjector(
  tasks: TaskWithAttribute[],
  completions: TaskCompletion[],
) {
  const recurringTasks = tasks.filter(isRecurringTask);
  const seen = new Set<string>();
  const completionByPeriod = new Map(
    completions.map((completion) => [
      toPeriodId(completion.taskId, completion.periodKey),
      completion,
    ]),
  );

  return (date: Date, skip?: (task: RecurringTask, periodKey: string) => boolean) => {
    const items: AgendaItem[] = [];

    for (const task of recurringTasks) {
      const periodKey = getPeriodKeyForDate(task.cadence, date);
      const id = toPeriodId(task.id, periodKey);

      if (seen.has(id) || skip?.(task, periodKey)) {
        continue;
      }

      seen.add(id);
      items.push(toAgendaItem(task, periodKey, completionByPeriod.get(id)));
    }

    return items.sort(
      (left, right) =>
        left.attributeName.localeCompare(right.attributeName) ||
        left.title.localeCompare(right.title),
    );
  };
}

export function findRecurringTasks(
  userId: string,
  filters: { attributeId?: string; cadence?: RecurringCadence },
) {
  return db.task.findMany({
    where: {
      userId,
      isActive: true,
      taskKind: TaskKind.RECURRING,
      cadence: filters.cadence ?? { in: RECURRING_CADENCES },
      ...(filters.attributeId && { attributeId: filters.attributeId }),
    },
    include: { attribute: true },
    orderBy: TASK_ORDER,
  });
}

export function findCompletionsForDates(
  userId: string,
  tasks: TaskWithAttribute[],
  dates: Date[],
) {
  const periodKeys = new Set(
    dates.flatMap((date) =>
      RECURRING_CADENCES.map((cadence) => getPeriodKeyForDate(cadence, date)),
    ),
  );

  return db.taskCompletion.findMany({
    where: {
      userId,
      taskId: { in: tasks.map(({ id }) => id) },
      periodKey: { in: [...periodKeys] },
    },
  });
}
