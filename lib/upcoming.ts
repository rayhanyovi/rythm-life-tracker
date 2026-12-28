import { type TaskCompletion, TaskCadence } from "@prisma/client";

import {
  createAgendaProjector,
  findCompletionsForDates,
  findRecurringTasks,
  type RecurringCadence,
} from "@/lib/agenda";
import {
  getCurrentLocalDate,
  getLocalDateKey,
  getPeriodKeyForDate,
  shiftPeriodDate,
} from "@/lib/periods";
import type { TaskWithAttribute } from "@/lib/tasks";

type UpcomingInput = {
  completions: TaskCompletion[];
  horizonDays: number;
  referenceDate?: Date;
  tasks: TaskWithAttribute[];
};

function getHorizonDates(referenceDate: Date, horizonDays: number) {
  const startDate = getCurrentLocalDate(referenceDate);

  return Array.from({ length: horizonDays }, (_, index) =>
    shiftPeriodDate(TaskCadence.DAILY, startDate, index + 1),
  );
}

export function mapUpcomingAgenda({
  completions,
  horizonDays,
  referenceDate = new Date(),
  tasks,
}: UpcomingInput) {
  const startDate = getCurrentLocalDate(referenceDate);
  const dates = getHorizonDates(referenceDate, horizonDays);
  const projectTasks = createAgendaProjector(tasks, completions);

  return {
    startDate: getLocalDateKey(startDate),
    endDate: getLocalDateKey(dates.at(-1) ?? startDate),
    horizonDays,
    groups: dates
      .map((date) => ({
        date: getLocalDateKey(date),
        // The current week and month already show on Today.
        items: projectTasks(
          date,
          ({ cadence }, periodKey) =>
            periodKey === getPeriodKeyForDate(cadence, startDate),
        ),
      }))
      .filter((group) => group.items.length > 0),
  };
}

export async function getUpcoming(
  userId: string,
  filters: {
    attributeId?: string;
    cadence?: RecurringCadence;
    horizon: number;
  },
) {
  const referenceDate = new Date();
  const tasks = await findRecurringTasks(userId, filters);
  const completions = await findCompletionsForDates(
    userId,
    tasks,
    getHorizonDates(referenceDate, filters.horizon),
  );

  return mapUpcomingAgenda({
    completions,
    horizonDays: filters.horizon,
    referenceDate,
    tasks,
  });
}
