import type { Metadata } from "next";

import { BrandMark } from "@/components/app/brand";
import { EmptyState } from "@/components/app/empty-state";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center">
      <BrandMark className="size-10" />
      <EmptyState
        title="You're offline"
        action={
          <Button asChild>
            {/* A full page load, so the connection is really tried again. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/today">Try again</a>
          </Button>
        }
      >
        Rythm needs a connection to load and save your tasks. Nothing you already
        saved is lost.
      </EmptyState>
    </main>
  );
}
