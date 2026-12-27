import Link from "next/link";

import { Brand } from "@/components/app/brand";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-sidebar px-5">
      <header className="mx-auto flex h-20 w-full max-w-sm items-center">
        <Link href="/">
          <Brand />
        </Link>
      </header>
      <main className="mx-auto w-full max-w-sm flex-1 pt-8 pb-16 sm:pt-16">
        {children}
      </main>
    </div>
  );
}
