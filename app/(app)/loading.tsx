import { ListSkeleton } from "@/components/app/query-view";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <>
      <Skeleton className="mb-12 h-9 w-40" />
      <ListSkeleton />
    </>
  );
}
