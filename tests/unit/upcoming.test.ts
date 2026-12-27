import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { TaskCadence } from "@prisma/client";

import { mapUpcomingAgenda } from "../../lib/upcoming";
import { buildCompletion, buildTask } from "../helpers/fixtures";

describe("mapUpcomingAgenda", () => {
  it("projects recurring tasks into future date groups without duplicating the current period", () => {
    const agenda = mapUpcomingAgenda({
      completions: [],
      horizonDays: 10,
      tasks: [
        buildTask("task-daily", TaskCadence.DAILY),
        buildTask("task-weekly", TaskCadence.WEEKLY),
        buildTask("task-todo", null),
      ],
      referenceDate: new Date("2026-05-05T05:00:00.000Z"),
    });

    assert.equal(agenda.startDate, "2026-05-05");
    assert.equal(agenda.endDate, "2026-05-15");
    assert.equal(
      agenda.groups.some((group) =>
        group.items.some((item) => item.taskId === "task-todo"),
      ),
      false,
    );

    const dailyItems = agenda.groups.flatMap((group) =>
      group.items.filter((item) => item.taskId === "task-daily"),
    );
    const weeklyItems = agenda.groups.flatMap((group) =>
      group.items.filter((item) => item.taskId === "task-weekly"),
    );

    assert.equal(dailyItems.length, 10);
    assert.deepEqual(
      weeklyItems.map((item) => item.periodKey),
      ["2026-W20"],
    );
  });

  it("attaches completion state for projected periods", () => {
    const agenda = mapUpcomingAgenda({
      completions: [
        buildCompletion(
          "task-daily",
          TaskCadence.DAILY,
          "2026-05-06",
          "2026-05-06T08:00:00.000Z",
        ),
      ],
      horizonDays: 1,
      tasks: [buildTask("task-daily", TaskCadence.DAILY)],
      referenceDate: new Date("2026-05-05T05:00:00.000Z"),
    });
    const item = agenda.groups[0]?.items[0];

    assert.equal(item?.completionId, "completion-task-daily-2026-05-06");
    assert.equal(item?.isCompleted, true);
    assert.equal(item?.note, "Done early");
  });
});
