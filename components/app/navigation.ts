import {
  BookOpenText,
  CalendarDays,
  CircleCheck,
  History,
  ListTodo,
  type LucideIcon,
  Shapes,
  Sunrise,
} from "lucide-react";

export type NavItem = { href: string; icon: LucideIcon; label: string };

/** On phones these are the tabs; everything else moves under "More". */
export const PRIMARY_NAV: NavItem[] = [
  { href: "/today", icon: CircleCheck, label: "Today" },
  { href: "/upcoming", icon: Sunrise, label: "Upcoming" },
  { href: "/calendar", icon: CalendarDays, label: "Calendar" },
  { href: "/lists", icon: ListTodo, label: "Lists" },
];

export const SECONDARY_NAV: NavItem[] = [
  { href: "/activity-log", icon: History, label: "Activity Log" },
  { href: "/attributes", icon: Shapes, label: "Attributes" },
];

/** Planned modules, visible but not available yet. */
export const PLANNED_NAV = [{ icon: BookOpenText, label: "Journal" }];
