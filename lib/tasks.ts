import type { Attribute, Prisma, Task } from "@prisma/client";
import type { z } from "zod";

import { findOwnedAttribute } from "@/lib/attributes";
import { db } from "@/lib/db";
import { ApiError } from "@/lib/http";
import { getDateForLocalDateInput, getLocalDateKey } from "@/lib/periods";
import type {
  createTaskSchema,
  listTasksQuerySchema,
  updateTaskSchema,
} from "@/lib/validators/task";

export type TaskWithAttribute = Task & { attribute: Attribute };

/** Attribute order first, then title: the order every task list uses. */
export const TASK_ORDER = [
  { attribute: { sortOrder: "asc" } },
  { title: "asc" },
] satisfies Prisma.TaskOrderByWithRelationInput[];

function toTaskRecord(task: TaskWithAttribute) {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    attributeId: task.attributeId,
    attributeName: task.attribute.name,
    taskKind: task.taskKind,
    cadence: task.cadence,
    dueDate: task.dueDate ? getLocalDateKey(task.dueDate) : null,
    isActive: task.isActive,
    createdAt: task.createdAt.toISOString(),
  };
}

export async function findOwnedTask(userId: string, id: string) {
  const task = await db.task.findFirst({
    where: { id, userId },
    include: { attribute: true },
  });

  if (!task) {
    throw new ApiError(404, "Task not found.");
  }

  return task;
}

export async function getTask(userId: string, id: string) {
  return toTaskRecord(await findOwnedTask(userId, id));
}

export async function listTasks(
  userId: string,
  filters: z.output<typeof listTasksQuerySchema>,
) {
  const { attributeId, cadence, includeInactive, search, taskKind } = filters;
  const contains = { contains: search, mode: "insensitive" } as const;
  const tasks = await db.task.findMany({
    where: {
      userId,
      ...(search && { OR: [{ title: contains }, { description: contains }] }),
      ...(attributeId && { attributeId }),
      ...(taskKind && { taskKind }),
      ...(cadence && { cadence }),
      ...(!includeInactive && { isActive: true }),
    },
    include: { attribute: true },
    orderBy: TASK_ORDER,
  });

  return tasks.map(toTaskRecord);
}

export async function createTask(
  userId: string,
  input: z.output<typeof createTaskSchema>,
) {
  await findOwnedAttribute(userId, input.attributeId);

  const task = await db.task.create({
    data: {
      userId,
      attributeId: input.attributeId,
      title: input.title,
      description: input.description ?? null,
      taskKind: input.taskKind,
      cadence: input.cadence ?? null,
      dueDate: input.dueDate ? parseDueDate(input.dueDate) : null,
      habitMode: input.habitMode ?? null,
      isActive: input.isActive ?? true,
    },
    include: { attribute: true },
  });

  return toTaskRecord(task);
}

export async function updateTask(
  userId: string,
  id: string,
  { dueDate, ...changes }: z.output<typeof updateTaskSchema>,
) {
  const existing = await findOwnedTask(userId, id);

  if (changes.attributeId) {
    await findOwnedAttribute(userId, changes.attributeId);
  }

  if (changes.cadence && changes.cadence !== existing.cadence) {
    const completionCount = await db.taskCompletion.count({
      where: { userId, taskId: id },
    });

    if (completionCount > 0) {
      throw new ApiError(
        409,
        "Task cadence cannot be changed once completions already exist.",
      );
    }
  }

  // Prisma skips `undefined` fields, so only what the client sent is written.
  const task = await db.task.update({
    where: { id },
    data: { ...changes, dueDate: dueDate ? parseDueDate(dueDate) : dueDate },
    include: { attribute: true },
  });

  return toTaskRecord(task);
}

export async function deleteTask(userId: string, id: string) {
  const task = await findOwnedTask(userId, id);

  await db.task.delete({ where: { id: task.id } });
}

function parseDueDate(value: string) {
  const date = getDateForLocalDateInput(value);

  if (!date) {
    throw new ApiError(400, "dueDate must use YYYY-MM-DD format.");
  }

  return date;
}
