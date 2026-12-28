import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { TaskCadence } from "@prisma/client";

import { mapToday } from "../../lib/today";
import { buildCompletion, buildTask } from "../helpers/fixtures";

const NOON_IN_JAKARTA = new Date("2026-05-06T05:00:00.000Z");

describe("mapToday", () => {
  it("reports the current period, streak and recent rhythm", () => {
    const { date, items } = mapToday(
      [buildTask("run", TaskCadence.DAILY)],
      ["2026-05-03", "2026-05-05", "2026-05-06"].map((key) =>
        buildCompletion("run", TaskCadence.DAILY, key, `${key}T05:00:00.000Z`),
      ),
      NOON_IN_JAKARTA,
    );

    assert.equal(date, "2026-05-06");
    assert.equal(items[0].isCompletedNow, true);
    assert.equal(items[0].streak, 2);
    assert.deepEqual(items[0].recentPeriods, [
      false,
      false,
      false,
      true,
      false,
      true,
      true,
    ]);
  });

  it("keeps a finished to-do for the rest of its day only", () => {
    const tasks = [
      buildTask("open", null, { dueDate: new Date("2026-05-01T05:00:00.000Z") }),
      buildTask("done-today", null),
      buildTask("done-yesterday", null),
    ];
    const completions = [
      buildCompletion("done-today", TaskCadence.ONCE, "ONCE", "2026-05-05T18:00:00.000Z"),
      buildCompletion("done-yesterday", TaskCadence.ONCE, "ONCE", "2026-05-05T05:00:00.000Z"),
    ];
    const { items } = mapToday(tasks, completions, NOON_IN_JAKARTA);

    // 18:00 UTC on the 5th is already the 6th in Jakarta.
    assert.deepEqual(
      items.map(({ taskId }) => taskId),
      ["open", "done-today"],
    );
    assert.equal(items[0].dueDate, "2026-05-01");
    assert.equal(items[0].recentPeriods, null);
  });
});
