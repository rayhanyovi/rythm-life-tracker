"use client";

import { useState } from "react";

import { EmptyState } from "@/components/app/empty-state";
import { AttributeFilter, CadenceFilter, FilterBar } from "@/components/app/filters";
import { PageHeader, SectionHeading } from "@/components/app/page-header";
import { QueryView } from "@/components/app/query-view";
import { AttributeLabel } from "@/components/tasks/attribute-label";
import {
  type CompletionDetail,
  CompletionSheet,
} from "@/components/tasks/completion-sheet";
import { TaskList, TaskRow } from "@/components/tasks/task-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useActivityLog } from "@/hooks/queries";
import { useDetail } from "@/hooks/use-detail";
import { formatDay, formatTime } from "@/lib/format";

const NO_FILTERS = { attributeId: "", cadence: "", from: "", to: "" };

export function ActivityLogScreen() {
  const [filters, setFilters] = useState(NO_FILTERS);
  const log = useActivityLog(filters);
  const detail = useDetail<CompletionDetail>();
  const isFiltered = Object.values(filters).some(Boolean);
  const setFilter = (name: keyof typeof NO_FILTERS) => (value: string) =>
    setFilters((current) => ({ ...current, [name]: value }));

  return (
    <>
      <PageHeader title="Activity Log" description="Everything you have done." />
      <FilterBar>
        <AttributeFilter
          value={filters.attributeId}
          onChange={setFilter("attributeId")}
        />
        <CadenceFilter value={filters.cadence} onChange={setFilter("cadence")} />
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <DateInput label="From date" value={filters.from} onChange={setFilter("from")} />
          to
          <DateInput label="To date" value={filters.to} onChange={setFilter("to")} />
        </div>
        {isFiltered ? (
          <Button variant="ghost" size="sm" onClick={() => setFilters(NO_FILTERS)}>
            Clear
          </Button>
        ) : null}
      </FilterBar>
      <QueryView query={log}>
        {({ pages }) => {
          const { today } = pages[0];
          const items = pages.flatMap((page) => page.items);

          if (items.length === 0) {
            return (
              <EmptyState title={isFiltered ? "No matches" : "Nothing logged yet"}>
                {isFiltered
                  ? "Try a wider date range or fewer filters."
                  : "Tasks you complete are kept here, with their notes."}
              </EmptyState>
            );
          }

          return (
            <div className="space-y-10">
              {[...Map.groupBy(items, (item) => item.completedOn)].map(
                ([date, dayItems]) => (
                  <section key={date}>
                    <SectionHeading aside={dayItems.length}>
                      {formatDay(date, today)}
                    </SectionHeading>
                    <TaskList>
                      {dayItems.map((item) => (
                        <TaskRow
                          key={item.completionId}
                          title={item.taskTitle}
                          onOpen={() =>
                            detail.open({
                              ...item,
                              title: item.taskTitle,
                              when: `Done ${formatDay(date, today)} at ${formatTime(item.completedAt)}`,
                            })
                          }
                          meta={
                            <>
                              <AttributeLabel name={item.attributeName} />
                              <span className="truncate">{item.note}</span>
                            </>
                          }
                          trailing={
                            <time
                              dateTime={item.completedAt}
                              className="text-[13px] text-muted-foreground tabular-nums"
                            >
                              {formatTime(item.completedAt)}
                            </time>
                          }
                        />
                      ))}
                    </TaskList>
                  </section>
                ),
              )}
              {log.hasNextPage ? (
                <Button
                  variant="outline"
                  className="w-full"
                  disabled={log.isFetchingNextPage}
                  onClick={() => log.fetchNextPage()}
                >
                  {log.isFetchingNextPage ? "Loading…" : "Show older"}
                </Button>
              ) : null}
            </div>
          );
        }}
      </QueryView>
      <CompletionSheet detail={detail} />
    </>
  );
}

function DateInput({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  value: string;
}) {
  return (
    <Input
      type="date"
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-9 w-34"
    />
  );
}
