"use client";

import { EmptyState } from "@/components/app/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type QueryLike<T> = {
  data: T | undefined;
  error: Error | null;
  isPlaceholderData: boolean;
  refetch: () => unknown;
};

const SKELETON_WIDTHS = ["w-2/5", "w-3/5", "w-1/2", "w-2/5", "w-3/5"];

export function ListSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-7 pt-2">
      {SKELETON_WIDTHS.map((width, index) => (
        <div key={index} className="flex items-center gap-3">
          <Skeleton className="size-5" />
          <Skeleton className={cn("h-4", width)} />
        </div>
      ))}
    </div>
  );
}

/** Shows a query's loading and error states, then its data. */
export function QueryView<T>({
  children,
  query,
  skeleton = <ListSkeleton />,
}: {
  children: (data: T) => React.ReactNode;
  query: QueryLike<T>;
  skeleton?: React.ReactNode;
}) {
  if (query.data !== undefined) {
    return (
      <div
        className={cn(
          "transition-opacity",
          query.isPlaceholderData && "opacity-60",
        )}
      >
        {children(query.data)}
      </div>
    );
  }

  if (query.error) {
    return (
      <EmptyState
        title="Could not load this page"
        action={
          <Button variant="outline" onClick={() => query.refetch()}>
            Try again
          </Button>
        }
      >
        {query.error.message}
      </EmptyState>
    );
  }

  return skeleton;
}
