"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAttributes } from "@/hooks/queries";
import { CADENCE_LABELS } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Radix selects cannot hold an empty value, so "no filter" needs a name. */
const ALL = "all";

type FilterProps = {
  onChange: (value: string) => void;
  value: string;
};

export function FilterBar({ children }: { children: React.ReactNode }) {
  return <div className="mb-6 flex flex-wrap items-center gap-2">{children}</div>;
}

export function FilterSelect({
  allLabel,
  label,
  onChange,
  options,
  value,
}: FilterProps & {
  allLabel: string;
  label: string;
  options: { label: string; value: string }[];
}) {
  return (
    <Select
      value={value || ALL}
      onValueChange={(next) => onChange(next === ALL ? "" : next)}
    >
      <SelectTrigger
        aria-label={label}
        className={cn("h-9 w-auto max-w-48 text-sm", value && "border-primary")}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function AttributeFilter(props: FilterProps) {
  const { data: attributes = [] } = useAttributes();

  return (
    <FilterSelect
      label="Filter by attribute"
      allLabel="All attributes"
      options={attributes.map(({ id, name }) => ({ label: name, value: id }))}
      {...props}
    />
  );
}

export function CadenceFilter(props: FilterProps) {
  return (
    <FilterSelect
      label="Filter by cadence"
      allLabel="Any cadence"
      options={Object.entries(CADENCE_LABELS).map(([value, label]) => ({
        label,
        value,
      }))}
      {...props}
    />
  );
}

export function FilterToggle({
  children,
  onChange,
  value,
}: {
  children: React.ReactNode;
  onChange: (value: boolean) => void;
  value: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={value}
      onClick={() => onChange(!value)}
      className="h-9 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-pressed:bg-accent aria-pressed:text-accent-foreground"
    >
      {children}
    </button>
  );
}
