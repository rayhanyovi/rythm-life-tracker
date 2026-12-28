import type { Cadence, RecurringCadence } from "@/lib/api-types";

const DAY_MS = 86_400_000;

export const CADENCE_LABELS: Record<RecurringCadence, string> = {
  DAILY: "Daily",
  WEEKLY: "Weekly",
  MONTHLY: "Monthly",
};

const PERIOD_NOUNS: Record<RecurringCadence, string> = {
  DAILY: "day",
  WEEKLY: "week",
  MONTHLY: "month",
};

export function getCadenceLabel(cadence: Cadence) {
  return cadence && cadence !== "ONCE" ? CADENCE_LABELS[cadence] : "To-do";
}

/** "1 day", "3 weeks": a count in the unit the task repeats in. */
export function formatPeriods(count: number, cadence: Cadence) {
  const noun = cadence && cadence !== "ONCE" ? PERIOD_NOUNS[cadence] : "time";

  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

/** Date keys are calendar dates, so they are read and shown without a zone. */
export function formatDateKey(
  dateKey: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: "short",
    day: "numeric",
    month: "short",
  },
) {
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(
    new Date(dateKey),
  );
}

/** "Yesterday", "Tomorrow", or the date itself when it is further away. */
export function formatDay(dateKey: string, todayKey: string) {
  const distance = Math.round(
    (Date.parse(dateKey) - Date.parse(todayKey)) / DAY_MS,
  );
  const relative = { "-1": "Yesterday", "0": "Today", "1": "Tomorrow" }[distance];

  return relative ?? formatDateKey(dateKey);
}

export function formatTime(timestamp: string) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(timestamp));
}

export function shiftMonth(month: string, amount: number) {
  const [year, monthNumber] = month.split("-").map(Number);

  return new Date(Date.UTC(year, monthNumber - 1 + amount, 1))
    .toISOString()
    .slice(0, 7);
}
