"use client";

import { EmptyState } from "@/components/app/empty-state";
import { Button } from "@/components/ui/button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <EmptyState
      title="Something went wrong"
      action={<Button onClick={reset}>Try again</Button>}
    >
      This page could not be shown.
      {error.digest ? ` Reference: ${error.digest}` : null}
    </EmptyState>
  );
}
