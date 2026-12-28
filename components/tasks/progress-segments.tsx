import { cn } from "@/lib/utils";

/** One segment per task, so progress is countable at a glance. */
export function ProgressSegments({
  completed,
  total,
}: {
  completed: number;
  total: number;
}) {
  return (
    <div
      role="progressbar"
      aria-label="Tasks done"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={completed}
      className="flex gap-1"
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-1.5 flex-1 rounded-full transition-colors duration-300",
            index < completed ? "bg-primary" : "bg-muted",
          )}
        />
      ))}
    </div>
  );
}
