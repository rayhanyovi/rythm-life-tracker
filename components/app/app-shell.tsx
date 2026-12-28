"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

import {
  AccountControls,
  type AccountUser,
} from "@/components/app/account-controls";
import { Brand } from "@/components/app/brand";
import { MobileNav } from "@/components/app/mobile-nav";
import { NavLinks, SecondaryNav } from "@/components/app/nav-list";
import { PRIMARY_NAV } from "@/components/app/navigation";
import { TaskComposer, useTaskComposer } from "@/components/tasks/task-composer";
import { Button } from "@/components/ui/button";

function Sidebar({ user }: { user: AccountUser }) {
  const { createTask } = useTaskComposer();

  return (
    <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r bg-sidebar p-3 md:flex">
      <Link href="/today" className="flex h-12 items-center rounded-md px-3">
        <Brand />
      </Link>
      <Button variant="outline" className="mt-3 h-9" onClick={createTask}>
        <Plus />
        New task
      </Button>
      <nav aria-label="Main" className="mt-6 flex-1 overflow-y-auto">
        <ul className="space-y-0.5">
          <NavLinks items={PRIMARY_NAV} />
        </ul>
        <ul className="mt-6 space-y-0.5">
          <SecondaryNav />
        </ul>
      </nav>
      <AccountControls user={user} />
    </aside>
  );
}

function MobileHeader() {
  const { createTask } = useTaskComposer();

  return (
    <header className="flex h-14 items-center justify-between px-5 md:hidden">
      <Link href="/today">
        <Brand />
      </Link>
      <Button variant="ghost" size="icon" className="-mr-2" onClick={createTask}>
        <Plus className="size-5!" />
        <span className="sr-only">New task</span>
      </Button>
    </header>
  );
}

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: AccountUser;
}) {
  return (
    <TaskComposer>
      <div className="md:flex">
        <Sidebar user={user} />
        <div className="min-w-0 flex-1 pb-24 md:pb-0">
          <MobileHeader />
          <main className="mx-auto w-full max-w-2xl px-5 pt-4 pb-10 has-data-wide:max-w-5xl md:px-8 md:pt-14 md:pb-20">
            {children}
          </main>
        </div>
        <MobileNav user={user} />
      </div>
    </TaskComposer>
  );
}
