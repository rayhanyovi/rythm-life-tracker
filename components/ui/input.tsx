import { cn } from "@/lib/utils";

/** Text fields stay at 16px on phones, where iOS zooms into anything smaller. */
export const fieldStyles =
  "w-full rounded-md border border-input bg-background px-3 text-base transition-colors placeholder:text-muted-foreground hover:border-muted-foreground/50 focus-visible:border-ring focus-visible:outline-1 focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(fieldStyles, "h-10", className)} {...props} />;
}
