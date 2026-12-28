import { TaskCadence } from "@prisma/client";

import {
  getAppTimezone,
  getCurrentLocalDate,
  getPeriodKeyForDate,
  shiftPeriodDate,
} from "@/lib/periods";

export function calculateCurrentStreak(
  cadence: TaskCadence,
  completionPeriodKeys: string[],
  date = new Date(),
  timeZone = getAppTimezone(),
) {
  if (cadence === TaskCadence.ONCE) {
    return null;
  }

  const completionSet = new Set(completionPeriodKeys);
  const currentPeriodKey = getPeriodKeyForDate(cadence, date, timeZone);
  let cursorDate = getCurrentLocalDate(date, timeZone);

  if (!completionSet.has(currentPeriodKey)) {
    cursorDate = shiftPeriodDate(cadence, cursorDate, -1);
  }

  let streak = 0;

  while (true) {
    const periodKey = getPeriodKeyForDate(cadence, cursorDate, timeZone);

    if (!completionSet.has(periodKey)) {
      return streak;
    }

    streak += 1;
    cursorDate = shiftPeriodDate(cadence, cursorDate, -1);
  }
}

/**
 * Completion flags for the latest periods, oldest first and ending with the
 * current one. Null for one-time tasks, which have no rhythm to show.
 */
export function getRecentPeriods(
  cadence: TaskCadence,
  completionPeriodKeys: string[],
  date = new Date(),
  count = 7,
) {
  if (cadence === TaskCadence.ONCE) {
    return null;
  }

  const completionSet = new Set(completionPeriodKeys);
  const localDate = getCurrentLocalDate(date);

  return Array.from({ length: count }, (_, index) =>
    completionSet.has(
      getPeriodKeyForDate(
        cadence,
        shiftPeriodDate(cadence, localDate, index - count + 1),
      ),
    ),
  );
}
