import { cn } from "@/lib/utils";

/** An inline message about the form or page it sits in. */
export function Alert({
  children,
  title,
  variant = "default",
}: {
  children?: React.ReactNode;
  title: string;
  variant?: "default" | "destructive";
}) {
  return (
    <div
      role={variant === "destructive" ? "alert" : "status"}
      className={cn(
        "rounded-lg px-4 py-3 text-sm",
        variant === "destructive"
          ? "bg-destructive/8 text-destructive"
          : "bg-accent text-accent-foreground",
      )}
    >
      <p className="font-medium">{title}</p>
      {children ? <div className="mt-1 opacity-90">{children}</div> : null}
    </div>
  );
}
