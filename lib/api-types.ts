/** API response shapes, derived from the server code so they cannot drift. */
import type { listActivity } from "@/lib/activity-log";
import type { listAttributes } from "@/lib/attributes";
import type { getCalendarMonth } from "@/lib/calendar";
import type { listTasks } from "@/lib/tasks";
import type { getToday } from "@/lib/today";
import type { getUpcoming } from "@/lib/upcoming";

type Result<T extends (...args: never[]) => unknown> = Awaited<ReturnType<T>>;

export type ActivityPage = Result<typeof listActivity>;
export type ActivityItem = ActivityPage["items"][number];
export type Attribute = Result<typeof listAttributes>[number];
export type CalendarMonth = Result<typeof getCalendarMonth>;
export type CalendarDay = CalendarMonth["days"][number];
export type AgendaItem = CalendarDay["items"][number];
export type TaskRecord = Result<typeof listTasks>[number];
export type Today = Result<typeof getToday>;
export type TodayItem = Today["items"][number];
export type Upcoming = Result<typeof getUpcoming>;

export type RecurringCadence = AgendaItem["cadence"];
export type Cadence = TaskRecord["cadence"];
