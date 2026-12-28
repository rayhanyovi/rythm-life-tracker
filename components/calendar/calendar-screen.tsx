"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { AttributeFilter, CadenceFilter, FilterBar } from "@/components/app/filters";
import { PageHeader } from "@/components/app/page-header";
import { QueryView } from "@/components/app/query-view";
import { DayAgenda } from "@/components/calendar/day-agenda";
import { MonthGrid } from "@/components/calendar/month-grid";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCalendar } from "@/hooks/queries";
import { formatDateKey, shiftMonth } from "@/lib/format";

export function CalendarScreen() {
  const [attributeId, setAttributeId] = useState("");
  const [cadence, setCadence] = useState("");
  // Empty means the current month, which the server decides.
  const [month, setMonth] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const calendar = useCalendar({ attributeId, cadence, month });
  const shownMonth = calendar.data?.month;

  const goTo = (nextMonth: string) => {
    setMonth(nextMonth);
    setSelectedDate("");
  };

  return (
    <div data-wide>
      <PageHeader
        title="Calendar"
        description={
          shownMonth
            ? formatDateKey(`${shownMonth}-01`, { month: "long", year: "numeric" })
            : "\u00a0"
        }
        actions={
          <>
            <Button
              variant="outline"
              size="icon-sm"
              disabled={!shownMonth}
              onClick={() => shownMonth && goTo(shiftMonth(shownMonth, -1))}
            >
              <ChevronLeft />
              <span className="sr-only">Previous month</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => goTo("")}>
              Today
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              disabled={!shownMonth}
              onClick={() => shownMonth && goTo(shiftMonth(shownMonth, 1))}
            >
              <ChevronRight />
              <span className="sr-only">Next month</span>
            </Button>
          </>
        }
      />
      <FilterBar>
        <AttributeFilter value={attributeId} onChange={setAttributeId} />
        <CadenceFilter value={cadence} onChange={setCadence} />
      </FilterBar>
      <QueryView query={calendar} skeleton={<Skeleton className="h-112" />}>
        {({ days }) => {
          const todayKey = days.find((day) => day.isToday)?.date;
          const selected =
            days.find((day) => day.date === selectedDate) ??
            days.find((day) => day.isToday && day.inMonth) ??
            days.find((day) => day.inMonth)!;

          return (
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
              <MonthGrid
                days={days}
                selectedDate={selected.date}
                onSelect={setSelectedDate}
              />
              <DayAgenda day={selected} todayKey={todayKey} />
            </div>
          );
        }}
      </QueryView>
    </div>
  );
}
