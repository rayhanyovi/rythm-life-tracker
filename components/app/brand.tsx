import { cn } from "@/lib/utils";

const BAR_HEIGHTS = [6, 12, 9];

/** Three beats of different height: the app's rhythm motif. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-7", className)}>
      <rect width="24" height="24" rx="7" className="fill-primary" />
      {BAR_HEIGHTS.map((height, index) => (
        <rect
          key={height}
          x={6 + index * 4.75}
          y={12 - height / 2}
          width="2.5"
          height={height}
          rx="1.25"
          className="fill-primary-foreground"
        />
      ))}
    </svg>
  );
}

export function Brand() {
  return (
    <span className="flex items-center gap-2.5 text-base font-semibold tracking-tight">
      <BrandMark />
      Rythm
    </span>
  );
}
