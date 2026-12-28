import type { TaskCompletion } from "@prisma/client";

import {
  createAgendaProjector,
  findCompletionsForDates,
  findRecurringTasks,
  type RecurringCadence,
} from "@/lib/agenda";
import { getLocalDateKey } from "@/lib/periods";
import type { TaskWithAttribute } from "@/lib/tasks";

type CalendarInput = {
  completions: TaskCompletion[];
  month: string;
  referenceDate?: Date;
  tasks: TaskWithAttribute[];
};

const GRID_DAYS = 42;

function parseMonth(month: string) {
  const match = month.match(/^(\d{4})-(0[1-9]|1[0-2])$/);

  if (!match) {
    throw new Error("Invalid calendar month.");
  }

  return { year: Number(match[1]), monthIndex: Number(match[2]) - 1 };
}

/** Six Monday-first weeks around the month, matching the ISO week keys. */
function getGridDates(month: string) {
  const { monthIndex, year } = parseMonth(month);
  const firstWeekday = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  const leadingDays = (firstWeekday + 6) % 7;

  return Array.from(
    { length: GRID_DAYS },
    (_, index) => new Date(Date.UTC(year, monthIndex, 1 - leadingDays + index)),
  );
}

export function mapCalendarMonth({
  completions,
  month,
  referenceDate = new Date(),
  tasks,
}: CalendarInput) {
  const { monthIndex, year } = parseMonth(month);
  const todayKey = getLocalDateKey(referenceDate);
  const projectTasks = createAgendaProjector(tasks, completions);

  return {
    month,
    startDate: getLocalDateKey(new Date(Date.UTC(year, monthIndex, 1))),
    endDate: getLocalDateKey(new Date(Date.UTC(year, monthIndex + 1, 0))),
    days: getGridDates(month).map((date) => {
      const dateKey = getLocalDateKey(date);
      const items = projectTasks(date);

      return {
        date: dateKey,
        dayOfMonth: date.getUTCDate(),
        inMonth: date.getUTCMonth() === monthIndex,
        isToday: dateKey === todayKey,
        completedCount: items.filter((item) => item.isCompleted).length,
        totalCount: items.length,
        items,
      };
    }),
  };
}

export async function getCalendarMonth(
  userId: string,
  filters: { attributeId?: string; cadence?: RecurringCadence; month?: string },
) {
  const month = filters.month ?? getLocalDateKey().slice(0, 7);
  const tasks = await findRecurringTasks(userId, filters);
  const completions = await findCompletionsForDates(
    userId,
    tasks,
    getGridDates(month),
  );

  return mapCalendarMonth({ completions, month, tasks });
}
