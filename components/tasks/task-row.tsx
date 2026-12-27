import { cn } from "@/lib/utils";

export function TaskList({ children }: { children: React.ReactNode }) {
  return <ul className="divide-y">{children}</ul>;
}

/** One line in any task list. The text opens the detail; `leading` acts. */
export function TaskRow({
  isDimmed = false,
  leading,
  meta,
  onOpen,
  title,
  trailing,
}: {
  isDimmed?: boolean;
  leading?: React.ReactNode;
  meta?: React.ReactNode;
  onOpen: () => void;
  title: string;
  trailing?: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-3.5">
      {leading}
      <button
        type="button"
        onClick={onOpen}
        className="group flex min-h-15 min-w-0 flex-1 items-center gap-4 py-2.5 text-left"
      >
        <span className="min-w-0 flex-1 space-y-0.5">
          <span
            className={cn(
              "block truncate text-[15px] font-medium underline-offset-4 transition-colors group-hover:underline",
              isDimmed && "font-normal text-muted-foreground",
            )}
          >
            {title}
          </span>
          {meta ? (
            <span className="flex items-center gap-2 text-[13px] text-muted-foreground">
              {meta}
            </span>
          ) : null}
        </span>
        {trailing}
      </button>
    </li>
  );
}
