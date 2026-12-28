import { type TaskCompletion, TaskCadence, TaskKind } from "@prisma/client";

import { getEffectiveCadence } from "@/lib/completions";
import { db } from "@/lib/db";
import {
  getCurrentPeriodKey,
  getDateForLocalDateInput,
  getLocalDateKey,
  shiftPeriodDate,
} from "@/lib/periods";
import { calculateCurrentStreak, getRecentPeriods } from "@/lib/streaks";
import { TASK_ORDER, type TaskWithAttribute } from "@/lib/tasks";

const STREAK_WINDOW_MONTHS = 24;

export function mapToday(
  tasks: TaskWithAttribute[],
  completions: TaskCompletion[],
  date = new Date(),
) {
  const todayKey = getLocalDateKey(date);
  const completionsByTask = Map.groupBy(completions, ({ taskId }) => taskId);

  const items = tasks.map((task) => {
    const cadence = getEffectiveCadence(task);
    const currentPeriodKey = getCurrentPeriodKey(cadence, date);
    const taskCompletions = completionsByTask.get(task.id) ?? [];
    const periodKeys = taskCompletions.map(({ periodKey }) => periodKey);
    const current = taskCompletions.find(
      ({ periodKey }) => periodKey === currentPeriodKey,
    );

    return {
      taskId: task.id,
      title: task.title,
      description: task.description,
      attributeId: task.attributeId,
      attributeName: task.attribute.name,
      taskKind: task.taskKind,
      cadence: task.cadence,
      dueDate: task.dueDate ? getLocalDateKey(task.dueDate) : null,
      isActive: task.isActive,
      isCompletedNow: Boolean(current),
      completionId: current?.id ?? null,
      completedOn: current ? getLocalDateKey(current.completedAt) : null,
      note: current?.note ?? null,
      streak: calculateCurrentStreak(cadence, periodKeys, date),
      recentPeriods: getRecentPeriods(cadence, periodKeys, date),
    };
  });

  return {
    date: todayKey,
    // A finished to-do stays visible for the day it was done, then leaves.
    items: items.filter(
      (item) =>
        item.taskKind !== TaskKind.TODO ||
        item.completedOn === null ||
        item.completedOn >= todayKey,
    ),
  };
}

export async function getToday(
  userId: string,
  filters: { attributeId?: string; includeInactive: boolean },
) {
  const now = new Date();
  const endOfToday = getDateForLocalDateInput(getLocalDateKey(now), undefined, 23)!;
  const tasks = await db.task.findMany({
    where: {
      userId,
      ...(filters.attributeId && { attributeId: filters.attributeId }),
      ...(!filters.includeInactive && { isActive: true }),
      OR: [
        { taskKind: TaskKind.RECURRING },
        { taskKind: TaskKind.TODO, dueDate: { lte: endOfToday } },
      ],
    },
    include: { attribute: true },
    orderBy: TASK_ORDER,
  });
  const completions = await db.taskCompletion.findMany({
    where: {
      userId,
      taskId: { in: tasks.map(({ id }) => id) },
      OR: [
        { cadence: TaskCadence.ONCE },
        {
          completedAt: {
            gte: shiftPeriodDate(TaskCadence.MONTHLY, now, -STREAK_WINDOW_MONTHS),
          },
        },
      ],
    },
  });

  return mapToday(tasks, completions, now);
}
