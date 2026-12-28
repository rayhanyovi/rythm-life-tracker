import type { z } from "zod";

import { db } from "@/lib/db";
import { ApiError } from "@/lib/http";
import { getDateForLocalDateInput, getLocalDateKey } from "@/lib/periods";
import type { activityLogQuerySchema } from "@/lib/validators/activity-log";

const PAGE_SIZE = 50;
const DAY_MS = 86_400_000;

type Cursor = { completedAt: string; id: string };

export async function listActivity(
  userId: string,
  filters: z.output<typeof activityLogQuerySchema>,
) {
  const { attributeId, cadence, taskId } = filters;
  const from = filters.from ? getStartOfDay(filters.from) : undefined;
  const until = filters.to
    ? new Date(getStartOfDay(filters.to).getTime() + DAY_MS)
    : undefined;
  const cursor = filters.cursor ? decodeCursor(filters.cursor) : null;

  const completions = await db.taskCompletion.findMany({
    where: {
      userId,
      ...((from || until) && {
        completedAt: { ...(from && { gte: from }), ...(until && { lt: until }) },
      }),
      ...(cursor && {
        OR: [
          { completedAt: { lt: new Date(cursor.completedAt) } },
          {
            completedAt: new Date(cursor.completedAt),
            id: { lt: cursor.id },
          },
        ],
      }),
      task: {
        userId,
        ...(taskId && { id: taskId }),
        ...(attributeId && { attributeId }),
      },
      ...(cadence && { cadence }),
    },
    include: { task: { include: { attribute: true } } },
    orderBy: [{ completedAt: "desc" }, { id: "desc" }],
    take: PAGE_SIZE + 1,
  });

  const page = completions.slice(0, PAGE_SIZE);
  const last = page.at(-1);

  return {
    today: getLocalDateKey(),
    items: page.map((completion) => ({
      completionId: completion.id,
      completedAt: completion.completedAt.toISOString(),
      completedOn: getLocalDateKey(completion.completedAt),
      note: completion.note,
      taskId: completion.taskId,
      taskTitle: completion.task.title,
      cadence: completion.cadence,
      attributeId: completion.task.attributeId,
      attributeName: completion.task.attribute.name,
      periodKey: completion.periodKey,
    })),
    nextCursor:
      completions.length > PAGE_SIZE && last
        ? encodeCursor({
            completedAt: last.completedAt.toISOString(),
            id: last.id,
          })
        : null,
  };
}

function getStartOfDay(value: string) {
  const date = getDateForLocalDateInput(value, undefined, 0);

  if (!date) {
    throw new ApiError(400, "Dates must use YYYY-MM-DD format.");
  }

  return date;
}

function encodeCursor(cursor: Cursor) {
  return Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
}

function decodeCursor(value: string): Cursor {
  try {
    const cursor = JSON.parse(
      Buffer.from(value, "base64url").toString("utf8"),
    ) as Partial<Cursor>;

    if (cursor.id && !Number.isNaN(Date.parse(cursor.completedAt ?? ""))) {
      return cursor as Cursor;
    }
  } catch {
    // Reported below, like any other malformed cursor.
  }

  throw new ApiError(400, "cursor is invalid.");
}
