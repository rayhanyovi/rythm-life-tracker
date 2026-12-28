"use client";

import { useState } from "react";

import { EmptyState } from "@/components/app/empty-state";
import { AttributeFilter, FilterBar } from "@/components/app/filters";
import { PageHeader, SectionHeading } from "@/components/app/page-header";
import { QueryView } from "@/components/app/query-view";
import { AttributeLabel } from "@/components/tasks/attribute-label";
import {
  type CompletionDetail,
  CompletionSheet,
} from "@/components/tasks/completion-sheet";
import { TaskList, TaskRow } from "@/components/tasks/task-row";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUpcoming } from "@/hooks/queries";
import { useDetail } from "@/hooks/use-detail";
import type { AgendaItem, Upcoming } from "@/lib/api-types";
import { CADENCE_LABELS, formatDay } from "@/lib/format";

const HORIZONS = ["7", "14", "30"];

/** Daily tasks fall on every date, so they are listed once instead. */
function splitAgenda({ groups }: Upcoming) {
  const daily = new Map<string, AgendaItem>();
  const days = groups.map(({ date, items }) => ({
    date,
    items: items.filter((item) => {
      if (item.cadence === "DAILY") {
        daily.set(item.taskId, item);
      }

      return item.cadence !== "DAILY";
    }),
  }));

  return {
    daily: [...daily.values()],
    days: days.filter(({ items }) => items.length > 0),
  };
}

export function UpcomingScreen() {
  const [attributeId, setAttributeId] = useState("");
  const [horizon, setHorizon] = useState(HORIZONS[0]);
  const upcoming = useUpcoming({ attributeId, horizon });
  const detail = useDetail<CompletionDetail>();

  return (
    <>
      <PageHeader title="Upcoming" description="What comes back around next." />
      <FilterBar>
        <Select value={horizon} onValueChange={setHorizon}>
          <SelectTrigger aria-label="Horizon" className="h-9 w-auto text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {HORIZONS.map((days) => (
              <SelectItem key={days} value={days}>
                Next {days} days
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <AttributeFilter value={attributeId} onChange={setAttributeId} />
      </FilterBar>
      <QueryView query={upcoming}>
        {(data) => {
          const { daily, days } = splitAgenda(data);
          const openItem = (item: AgendaItem, when: string) =>
            detail.open({ ...item, when });

          if (daily.length + days.length === 0) {
            return (
              <EmptyState title="Nothing scheduled">
                Recurring tasks appear here ahead of time, once you have some.
              </EmptyState>
            );
          }

          return (
            <div className="space-y-10">
              {days.map(({ date, items }) => {
                const day = formatDay(date, data.startDate);

                return (
                  <AgendaSection
                    key={date}
                    title={day}
                    items={items}
                    onOpen={(item) => openItem(item, `From ${day}`)}
                  />
                );
              })}
              <AgendaSection
                title="Every day"
                items={daily}
                onOpen={(item) => openItem(item, "Every day")}
              />
            </div>
          );
        }}
      </QueryView>
      <CompletionSheet detail={detail} />
    </>
  );
}

function AgendaSection({
  items,
  onOpen,
  title,
}: {
  items: AgendaItem[];
  onOpen: (item: AgendaItem) => void;
  title: string;
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section>
      <SectionHeading>{title}</SectionHeading>
      <TaskList>
        {items.map((item) => (
          <TaskRow
            key={item.id}
            title={item.title}
            onOpen={() => onOpen(item)}
            meta={<AttributeLabel name={item.attributeName} />}
            trailing={
              <span className="text-[13px] text-muted-foreground">
                {CADENCE_LABELS[item.cadence]}
              </span>
            }
          />
        ))}
      </TaskList>
    </section>
  );
}
