"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Ellipsis } from "lucide-react";

import {
  AccountControls,
  type AccountUser,
} from "@/components/app/account-controls";
import { SecondaryNav } from "@/components/app/nav-list";
import { PRIMARY_NAV, SECONDARY_NAV } from "@/components/app/navigation";
import { Sheet, SheetBody, SheetContent, SheetFooter } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const TAB_STYLES =
  "flex h-14 flex-1 flex-col items-center justify-center gap-1 text-[11px] transition-colors [&_svg]:size-5";

export function MobileNav({ user }: { user: AccountUser }) {
  const pathname = usePathname();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const isMoreActive = SECONDARY_NAV.some(({ href }) => href === pathname);
  const tabTone = (isActive: boolean) =>
    isActive ? "font-medium text-primary" : "text-muted-foreground";

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {PRIMARY_NAV.map(({ href, icon: Icon, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={cn(TAB_STYLES, tabTone(pathname === href))}
        >
          <Icon />
          {label}
        </Link>
      ))}
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setIsMoreOpen(true)}
        className={cn(TAB_STYLES, tabTone(isMoreActive))}
      >
        <Ellipsis />
        More
      </button>

      <Sheet open={isMoreOpen} onOpenChange={setIsMoreOpen}>
        <SheetContent title="More">
          <SheetBody className="px-3">
            <ul>
              <SecondaryNav onNavigate={() => setIsMoreOpen(false)} />
            </ul>
          </SheetBody>
          <SheetFooter className="block px-3">
            <AccountControls user={user} />
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </nav>
  );
}
