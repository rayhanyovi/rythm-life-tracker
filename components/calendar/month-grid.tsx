import { AttributeDot } from "@/components/tasks/attribute-label";
import type { CalendarDay } from "@/lib/api-types";
import { formatDateKey } from "@/lib/format";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MAX_TITLES = 2;

export function MonthGrid({
  days,
  onSelect,
  selectedDate,
}: {
  days: CalendarDay[];
  onSelect: (date: string) => void;
  selectedDate: string;
}) {
  return (
    <div>
      <div aria-hidden className="grid grid-cols-7 pb-2">
        {WEEKDAYS.map((weekday) => (
          <span
            key={weekday}
            className="text-center text-[13px] text-muted-foreground sm:pl-2 sm:text-left"
          >
            {weekday}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border bg-border">
        {days.map((day) => (
          <DayCell
            key={day.date}
            day={day}
            isSelected={day.date === selectedDate}
            onSelect={() => onSelect(day.date)}
          />
        ))}
      </div>
    </div>
  );
}

function DayCell({
  day,
  isSelected,
  onSelect,
}: {
  day: CalendarDay;
  isSelected: boolean;
  onSelect: () => void;
}) {
  // Daily tasks are on every date, so only the others are worth naming.
  const named = day.items.filter((item) => item.cadence !== "DAILY");
  const hiddenCount = named.length - MAX_TITLES;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      aria-label={`${formatDateKey(day.date)}, ${day.completedCount} of ${day.totalCount} done`}
      className={cn(
        "flex min-h-14 flex-col items-center gap-1.5 bg-background p-1.5 transition-colors hover:bg-muted focus-visible:-outline-offset-2 sm:min-h-24 sm:items-stretch sm:p-2",
        !day.inMonth && "text-muted-foreground/60",
        isSelected && "bg-accent hover:bg-accent",
      )}
    >
      <span
        className={cn(
          "flex size-6 items-center justify-center rounded-full text-[13px] tabular-nums sm:-ml-0.5",
          day.isToday && "bg-primary font-semibold text-primary-foreground",
        )}
      >
        {day.dayOfMonth}
      </span>
      <span className="hidden min-w-0 space-y-0.5 text-left text-xs sm:block">
        {named.slice(0, MAX_TITLES).map((item) => (
          <span key={item.id} className="flex items-center gap-1.5">
            <AttributeDot name={item.attributeName} />
            <span
              className={cn(
                "truncate",
                item.isCompleted && "text-muted-foreground",
              )}
            >
              {item.title}
            </span>
          </span>
        ))}
        {hiddenCount > 0 ? (
          <span className="block text-muted-foreground">+{hiddenCount} more</span>
        ) : null}
      </span>
      <CompletionBar completed={day.completedCount} total={day.totalCount} />
    </button>
  );
}

function CompletionBar({ completed, total }: { completed: number; total: number }) {
  if (completed === 0) {
    return null;
  }

  return (
    <span className="mt-auto h-1 w-full max-w-8 overflow-hidden rounded-full bg-input/60 sm:max-w-none">
      <span
        className="block h-full rounded-full bg-primary"
        style={{ width: `${(completed / total) * 100}%` }}
      />
    </span>
  );
}
