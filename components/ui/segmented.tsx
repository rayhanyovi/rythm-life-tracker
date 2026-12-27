"use client";

import { cn } from "@/lib/utils";

/** A small set of exclusive options, shown side by side. */
export function Segmented<T extends string>({
  disabled,
  label,
  name,
  onChange,
  options,
  value,
}: {
  disabled?: boolean;
  label: string;
  name: string;
  onChange: (value: T) => void;
  options: readonly { label: string; value: T }[];
  value: T;
}) {
  return (
    <fieldset disabled={disabled} className="disabled:opacity-50">
      <legend className="mb-2 text-sm leading-none font-medium">{label}</legend>
      <div className="flex rounded-md bg-muted p-1">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex h-8 flex-1 cursor-pointer items-center justify-center rounded-sm text-sm text-muted-foreground transition-colors has-checked:bg-background has-checked:font-medium has-checked:text-foreground has-checked:shadow-xs has-focus-visible:outline-2 has-focus-visible:outline-ring",
              disabled && "cursor-not-allowed",
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
