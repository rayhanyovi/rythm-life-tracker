import type { Cadence } from "@/lib/api-types";
import { formatPeriods } from "@/lib/format";
import { cn } from "@/lib/utils";

/** The latest periods of a task as a row of beats, ending with the current one. */
export function RhythmStrip({
  cadence,
  className,
  periods,
}: {
  cadence: Cadence;
  className?: string;
  periods: boolean[];
}) {
  const completedCount = periods.filter(Boolean).length;

  return (
    <span
      role="img"
      aria-label={`Done in ${completedCount} of the last ${formatPeriods(periods.length, cadence)}`}
      className={cn("flex h-4 shrink-0 items-center gap-1", className)}
    >
      {periods.map((isCompleted, index) => (
        <span
          key={index}
          className={cn(
            "w-1 rounded-full transition-[height,background-color] duration-300",
            isCompleted ? "h-full bg-primary" : "h-1/4 bg-input",
          )}
        />
      ))}
    </span>
  );
}
