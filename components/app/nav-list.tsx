"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  type NavItem,
  PLANNED_NAV,
  SECONDARY_NAV,
} from "@/components/app/navigation";
import { cn } from "@/lib/utils";

const ITEM_STYLES =
  "flex h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors sm:h-9 [&_svg]:size-4";

export function NavLinks({
  items,
  onNavigate,
}: {
  items: NavItem[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return items.map(({ href, icon: Icon, label }) => {
    const isActive = pathname === href;

    return (
      <li key={href}>
        <Link
          href={href}
          onClick={onNavigate}
          aria-current={isActive ? "page" : undefined}
          className={cn(
            ITEM_STYLES,
            isActive
              ? "bg-accent font-medium text-accent-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <Icon />
          {label}
        </Link>
      </li>
    );
  });
}

/** The less frequent destinations, plus modules that are still planned. */
export function SecondaryNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      <NavLinks items={SECONDARY_NAV} onNavigate={onNavigate} />
      {PLANNED_NAV.map(({ icon: Icon, label }) => (
        <li
          key={label}
          aria-disabled
          className={cn(ITEM_STYLES, "text-muted-foreground/70")}
        >
          <Icon />
          {label}
          <span className="ml-auto text-xs">Soon</span>
        </li>
      ))}
    </>
  );
}
