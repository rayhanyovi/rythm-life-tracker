import assert from "node:assert/strict";
import { after, beforeEach, describe, it } from "node:test";

import { TaskCadence } from "@prisma/client";

import * as activityLogRoute from "../../app/api/activity-log/route";
import * as attributeRoute from "../../app/api/attributes/[id]/route";
import * as reorderRoute from "../../app/api/attributes/reorder/route";
import * as attributesRoute from "../../app/api/attributes/route";
import * as defaultAttributesRoute from "../../app/api/bootstrap/default-attributes/route";
import * as calendarRoute from "../../app/api/calendar/route";
import * as completionRoute from "../../app/api/completions/[id]/route";
import * as currentCompletionRoute from "../../app/api/tasks/[id]/current-completion/route";
import * as taskRoute from "../../app/api/tasks/[id]/route";
import * as tasksRoute from "../../app/api/tasks/route";
import * as todayRoute from "../../app/api/today/route";
import * as upcomingRoute from "../../app/api/upcoming/route";
import { db as runtimeDb } from "../../lib/db";
import { getCurrentPeriodKey } from "../../lib/periods";
import { type AppSession, sessionApi } from "../../lib/session";
import { createInMemoryAppDb } from "../helpers/in-memory-app-db";

type Handler = (
  request: Request,
  context?: { params: Promise<{ id?: string }> },
) => Promise<Response>;

const database = createInMemoryAppDb();
const mutableDb = runtimeDb as unknown as typeof database.db;
const originalDb = {
  $transaction: mutableDb.$transaction,
  attribute: mutableDb.attribute,
  task: mutableDb.task,
  taskCompletion: mutableDb.taskCompletion,
};
const originalGetSessionFromRequest = sessionApi.getSessionFromRequest;

function signInAs(userId: string | null) {
  sessionApi.getSessionFromRequest = async () =>
    userId ? ({ user: { id: userId } } as AppSession) : null;
}

/** Calls a handler the way Next.js would and returns the parsed response. */
async function call(
  handler: Handler,
  {
    body,
    id,
    method = "GET",
    query = "",
  }: { body?: unknown; id?: string; method?: string; query?: string } = {},
) {
  const response = await handler(
    new Request(`http://localhost/api${query}`, {
      method,
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
    { params: Promise.resolve({ id }) },
  );

  return {
    status: response.status,
    body: response.status === 204 ? null : await response.json(),
  };
}

async function createAttribute(name: string) {
  const { body, status } = await call(attributesRoute.POST, {
    method: "POST",
    body: { name },
  });

  assert.equal(status, 201);

  return body.attribute as { id: string; name: string };
}

async function createTask(input: Record<string, unknown>) {
  const { body, status } = await call(tasksRoute.POST, {
    method: "POST",
    body: input,
  });

  assert.equal(status, 201);

  return body.task as { attributeName: string; id: string; title: string };
}

describe("core route smoke flow", () => {
  beforeEach(() => {
    database.reset();
    Object.assign(mutableDb, database.db);
    signInAs("user_1");
  });

  after(() => {
    Object.assign(mutableDb, originalDb);
    sessionApi.getSessionFromRequest = originalGetSessionFromRequest;
  });

  it("follows a daily task from creation to every screen", async () => {
    const attribute = await createAttribute("  Health  ");
    const task = await createTask({
      attributeId: attribute.id,
      cadence: "DAILY",
      description: "Keep the streak alive.",
      taskKind: "RECURRING",
      title: "Morning run",
    });
    const periodKey = getCurrentPeriodKey(TaskCadence.DAILY);

    assert.equal(attribute.name, "Health");
    assert.equal(task.attributeName, "Health");

    const completed = await call(currentCompletionRoute.PUT, {
      method: "PUT",
      id: task.id,
      body: { note: "Finished before breakfast" },
    });

    assert.equal(completed.status, 200);
    assert.equal(completed.body.completion.periodKey, periodKey);

    const today = await call(todayRoute.GET);
    const [todayItem] = today.body.items;

    assert.equal(todayItem.attributeName, "Health");
    assert.equal(todayItem.isCompletedNow, true);
    assert.equal(todayItem.streak, 1);
    assert.equal(todayItem.recentPeriods.at(-1), true);

    const log = await call(activityLogRoute.GET);

    assert.equal(log.body.nextCursor, null);
    assert.equal(log.body.items.length, 1);
    assert.equal(log.body.items[0].taskTitle, "Morning run");
    assert.equal(log.body.items[0].attributeName, "Health");
    assert.equal(log.body.items[0].cadence, "DAILY");
    assert.equal(log.body.items[0].note, "Finished before breakfast");
    assert.equal(log.body.items[0].periodKey, periodKey);

    const calendar = await call(calendarRoute.GET);
    const calendarToday = calendar.body.days.find(
      (day: { isToday: boolean }) => day.isToday,
    );

    assert.equal(calendarToday.completedCount, 1);
    assert.equal(calendarToday.items[0].title, "Morning run");

    const upcoming = await call(upcomingRoute.GET);

    assert.equal(upcoming.body.groups.length, 7);
    assert.equal(upcoming.body.groups[0].items[0].isCompleted, false);

    const cleared = await call(currentCompletionRoute.DELETE, {
      method: "DELETE",
      id: task.id,
    });

    assert.equal(cleared.status, 204);
    assert.equal((await call(activityLogRoute.GET)).body.items.length, 0);
  });

  it("pages through the activity log without repeating entries", async () => {
    const attribute = await createAttribute("Health");
    const task = await createTask({
      attributeId: attribute.id,
      cadence: "DAILY",
      taskKind: "RECURRING",
      title: "Stretch",
    });

    await database.db.taskCompletion.createMany({
      data: Array.from({ length: 60 }, (_, index) => ({
        cadence: "DAILY",
        completedAt: new Date(Date.UTC(2026, 0, 1 + index, 5)),
        note: null,
        periodKey: `key-${index}`,
        taskId: task.id,
        userId: "user_1",
      })),
    });

    const first = await call(activityLogRoute.GET);
    const second = await call(activityLogRoute.GET, {
      query: `?cursor=${first.body.nextCursor}`,
    });
    const ids = [...first.body.items, ...second.body.items].map(
      (item: { completionId: string }) => item.completionId,
    );

    assert.equal(first.body.items.length, 50);
    assert.equal(second.body.items.length, 10);
    assert.equal(second.body.nextCursor, null);
    assert.equal(new Set(ids).size, 60);
    assert.equal(
      (await call(activityLogRoute.GET, { query: "?cursor=nope" })).status,
      400,
    );
  });

  it("keeps attributes that still have tasks", async () => {
    const attribute = await createAttribute("Career");
    const task = await createTask({
      attributeId: attribute.id,
      taskKind: "TODO",
      title: "Update portfolio",
    });
    const blocked = await call(attributeRoute.DELETE, {
      method: "DELETE",
      id: attribute.id,
    });

    assert.equal(blocked.status, 409);
    assert.match(blocked.body.error, /1 task still uses it/);

    await call(taskRoute.DELETE, { method: "DELETE", id: task.id });

    const deleted = await call(attributeRoute.DELETE, {
      method: "DELETE",
      id: attribute.id,
    });

    assert.equal(deleted.status, 204);
  });

  it("locks the cadence of a task once it has completions", async () => {
    const attribute = await createAttribute("Health");
    const { id } = await createTask({
      attributeId: attribute.id,
      cadence: "DAILY",
      taskKind: "RECURRING",
      title: "Run",
    });
    const patch = (body: unknown) =>
      call(taskRoute.PATCH, { method: "PATCH", id, body });

    assert.equal((await patch({ cadence: "WEEKLY" })).status, 200);

    await call(currentCompletionRoute.PUT, { method: "PUT", id, body: {} });

    assert.equal((await patch({ cadence: "DAILY" })).status, 409);

    const renamed = await patch({ title: "Long run" });

    assert.equal(renamed.body.task.title, "Long run");
    assert.equal(renamed.body.task.cadence, "WEEKLY");
  });

  it("seeds starter attributes once and reorders them", async () => {
    const seed = () => call(defaultAttributesRoute.POST, { method: "POST" });
    const first = await seed();
    const second = await seed();
    const ids = first.body.attributes.map(({ id }: { id: string }) => id);

    assert.ok(ids.length > 0);
    assert.deepEqual(second.body.createdNames, []);
    assert.equal(second.body.attributes.length, ids.length);

    const reordered = await call(reorderRoute.POST, {
      method: "POST",
      body: { attributeIds: ids.toReversed() },
    });

    assert.deepEqual(
      reordered.body.attributes.map(({ id }: { id: string }) => id),
      ids.toReversed(),
    );
  });

  it("hides records that belong to someone else", async () => {
    const attribute = await createAttribute("Health");
    const { id } = await createTask({
      attributeId: attribute.id,
      cadence: "DAILY",
      taskKind: "RECURRING",
      title: "Run",
    });
    const { body } = await call(currentCompletionRoute.PUT, {
      method: "PUT",
      id,
      body: {},
    });

    signInAs("user_2");

    const attempts = await Promise.all([
      call(taskRoute.GET, { id }),
      call(taskRoute.DELETE, { method: "DELETE", id }),
      call(currentCompletionRoute.PUT, { method: "PUT", id, body: {} }),
      call(attributeRoute.PATCH, {
        method: "PATCH",
        id: attribute.id,
        body: { name: "Mine now" },
      }),
      call(completionRoute.DELETE, {
        method: "DELETE",
        id: body.completion.id,
      }),
      call(tasksRoute.POST, {
        method: "POST",
        body: { attributeId: attribute.id, taskKind: "TODO", title: "Sneaky" },
      }),
    ]);

    assert.deepEqual(
      attempts.map(({ status }) => status),
      attempts.map(() => 404),
    );
    assert.deepEqual((await call(tasksRoute.GET)).body.tasks, []);
  });

  it("answers bad input and missing sessions with clear errors", async () => {
    const invalid = await call(tasksRoute.POST, {
      method: "POST",
      body: { title: "No attribute" },
    });

    assert.equal(invalid.status, 400);
    assert.equal(invalid.body.error, "Invalid request payload.");

    signInAs(null);

    const anonymous = await call(attributesRoute.GET);

    assert.equal(anonymous.status, 401);
    assert.equal(anonymous.body.error, "Authentication required.");
  });
});
