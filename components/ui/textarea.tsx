import { fieldStyles } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(fieldStyles, "field-sizing-content min-h-20 py-2", className)}
      {...props}
    />
  );
}
