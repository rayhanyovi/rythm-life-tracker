import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { activityLogQuerySchema } from "../../lib/validators/activity-log";
import {
  createAttributeSchema,
  reorderAttributesSchema,
} from "../../lib/validators/attribute";
import { calendarQuerySchema } from "../../lib/validators/calendar";
import {
  updateCompletionSchema,
  upsertCurrentCompletionSchema,
} from "../../lib/validators/completion";
import {
  createTaskSchema,
  listTasksQuerySchema,
  updateTaskSchema,
} from "../../lib/validators/task";
import { todayQuerySchema } from "../../lib/validators/today";
import { upcomingQuerySchema } from "../../lib/validators/upcoming";

describe("attribute validators", () => {
  it("trims names and rejects blank values", () => {
    assert.deepEqual(createAttributeSchema.parse({ name: "  Health  " }), {
      name: "Health",
    });
    assert.equal(createAttributeSchema.safeParse({ name: "   " }).success, false);
  });

  it("requires at least one id during reorder", () => {
    assert.equal(
      reorderAttributesSchema.safeParse({ attributeIds: [] }).success,
      false,
    );
  });
});

describe("task validators", () => {
  it("normalizes text during creation", () => {
    assert.deepEqual(
      createTaskSchema.parse({
        attributeId: "attr-1",
        cadence: "DAILY",
        description: "   ",
        taskKind: "RECURRING",
        title: "  Morning Run  ",
      }),
      {
        attributeId: "attr-1",
        cadence: "DAILY",
        description: null,
        taskKind: "RECURRING",
        title: "Morning Run",
      },
    );
  });

  it("requires a cadence for recurring tasks only", () => {
    const task = { attributeId: "attr-1", title: "Run" };

    assert.equal(
      createTaskSchema.safeParse({ ...task, taskKind: "RECURRING" }).success,
      false,
    );
    assert.equal(
      createTaskSchema.safeParse({ ...task, taskKind: "TODO" }).success,
      true,
    );
  });

  it("rejects empty update payloads", () => {
    assert.equal(updateTaskSchema.safeParse({}).success, false);
  });

  it("normalizes list query values", () => {
    assert.deepEqual(
      listTasksQuerySchema.parse({ includeInactive: "true", search: "  run  " }),
      { includeInactive: true, search: "run" },
    );
  });
});

describe("completion validators", () => {
  it("normalizes blank notes to null", () => {
    assert.deepEqual(
      upsertCurrentCompletionSchema.parse({
        note: "   ",
      }),
      {
      note: null,
      },
    );
  });

  it("accepts explicit null for note updates", () => {
    assert.deepEqual(updateCompletionSchema.parse({ note: null }), {
      note: null,
    });
  });
});

describe("today, upcoming and activity log validators", () => {
  it("normalizes query flags", () => {
    assert.deepEqual(todayQuerySchema.parse({ includeInactive: "false" }), {
      includeInactive: false,
    });
  });

  it("defaults the upcoming horizon to a week", () => {
    assert.deepEqual(upcomingQuerySchema.parse({}), { horizon: 7 });
    assert.equal(upcomingQuerySchema.safeParse({ horizon: "90" }).success, false);
  });

  it("rejects malformed dates", () => {
    assert.equal(
      activityLogQuerySchema.safeParse({
        from: "2026/03/11",
      }).success,
      false,
    );
  });

  it("accepts valid activity log filters", () => {
    assert.deepEqual(
      activityLogQuerySchema.parse({
        attributeId: "attr-1",
        from: "2026-03-01",
        taskId: "task-1",
        cadence: "WEEKLY",
        to: "2026-03-31",
      }),
      {
        attributeId: "attr-1",
        cadence: "WEEKLY",
        from: "2026-03-01",
        taskId: "task-1",
        to: "2026-03-31",
      },
    );
  });
});

describe("calendar validators", () => {
  it("accepts valid month and recurring task filters", () => {
    assert.deepEqual(
      calendarQuerySchema.parse({
        attributeId: "attr-1",
        month: "2026-05",
        cadence: "WEEKLY",
      }),
      {
        attributeId: "attr-1",
        cadence: "WEEKLY",
        month: "2026-05",
      },
    );
  });

  it("rejects malformed month input", () => {
    assert.equal(calendarQuerySchema.safeParse({ month: "2026-13" }).success, false);
    assert.equal(calendarQuerySchema.safeParse({ month: "May 2026" }).success, false);
  });
});
