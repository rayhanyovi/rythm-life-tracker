export function PageHeader({
  actions,
  description,
  title,
}: {
  actions?: React.ReactNode;
  description?: React.ReactNode;
  title: string;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold">{title}</h1>
        {description ? (
          <p className="text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function SectionHeading({
  aside,
  children,
}: {
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b pb-2">
      <h2 className="text-sm font-semibold tracking-normal">{children}</h2>
      {aside ? (
        <span className="text-[13px] text-muted-foreground tabular-nums">
          {aside}
        </span>
      ) : null}
    </div>
  );
}
