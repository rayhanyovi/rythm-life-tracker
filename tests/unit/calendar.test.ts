import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { TaskCadence } from "@prisma/client";

import { mapCalendarMonth } from "../../lib/calendar";
import { buildCompletion, buildTask } from "../helpers/fixtures";

describe("mapCalendarMonth", () => {
  it("builds a stable month grid and excludes non-recurring tasks", () => {
    const calendar = mapCalendarMonth({
      completions: [],
      month: "2026-05",
      tasks: [
        buildTask("task-daily", TaskCadence.DAILY),
        buildTask("task-weekly", TaskCadence.WEEKLY),
        buildTask("task-monthly", TaskCadence.MONTHLY),
        buildTask("task-todo", null),
      ],
      referenceDate: new Date("2026-05-06T05:00:00.000Z"),
    });

    assert.equal(calendar.days.length, 42);
    assert.equal(calendar.days[0].date, "2026-04-27", "weeks start on Monday");
    assert.equal(calendar.startDate, "2026-05-01");
    assert.equal(calendar.endDate, "2026-05-31");
    assert.equal(calendar.days.some((day) => day.isToday), true);
    assert.equal(
      calendar.days.some((day) =>
        day.items.some((item) => item.taskId === "task-todo"),
      ),
      false,
    );

    const dailyItems = calendar.days.flatMap((day) =>
      day.items.filter((item) => item.taskId === "task-daily"),
    );
    const weeklyItems = calendar.days.flatMap((day) =>
      day.items.filter((item) => item.taskId === "task-weekly"),
    );
    const monthlyItems = calendar.days.flatMap((day) =>
      day.items.filter((item) => item.taskId === "task-monthly"),
    );

    assert.equal(dailyItems.length, 42);
    assert.deepEqual(
      weeklyItems.map((item) => item.periodKey),
      [
        "2026-W18",
        "2026-W19",
        "2026-W20",
        "2026-W21",
        "2026-W22",
        "2026-W23",
      ],
    );
    assert.deepEqual(
      monthlyItems.map((item) => item.periodKey),
      ["2026-04", "2026-05", "2026-06"],
    );
  });

  it("attaches completion state to matching calendar items", () => {
    const calendar = mapCalendarMonth({
      completions: [
        buildCompletion(
          "task-daily",
          TaskCadence.DAILY,
          "2026-05-06",
          "2026-05-06T08:00:00.000Z",
        ),
      ],
      month: "2026-05",
      tasks: [buildTask("task-daily", TaskCadence.DAILY)],
      referenceDate: new Date("2026-05-06T05:00:00.000Z"),
    });
    const selectedDay = calendar.days.find((day) => day.date === "2026-05-06");
    const item = selectedDay?.items[0];

    assert.equal(item?.completionId, "completion-task-daily-2026-05-06");
    assert.equal(item?.isCompleted, true);
    assert.equal(item?.note, "Done early");
  });
});
