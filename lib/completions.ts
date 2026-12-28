import { type Task, TaskCadence } from "@prisma/client";

import { db } from "@/lib/db";
import { ApiError } from "@/lib/http";
import { getCurrentPeriodKey } from "@/lib/periods";
import { findOwnedTask } from "@/lib/tasks";

/** To-dos have no cadence; they complete once. */
export function getEffectiveCadence(task: Pick<Task, "cadence">) {
  return task.cadence ?? TaskCadence.ONCE;
}

async function getCurrentPeriod(userId: string, taskId: string) {
  const task = await findOwnedTask(userId, taskId);
  const cadence = getEffectiveCadence(task);

  return { userId, taskId, cadence, periodKey: getCurrentPeriodKey(cadence) };
}

export async function completeCurrentPeriod(
  userId: string,
  taskId: string,
  note: string | null,
) {
  const period = await getCurrentPeriod(userId, taskId);
  const completedAt = new Date();

  return db.taskCompletion.upsert({
    where: { userId_taskId_cadence_periodKey: period },
    update: { note, completedAt },
    create: { ...period, note, completedAt },
  });
}

export async function clearCurrentPeriod(userId: string, taskId: string) {
  const completion = await db.taskCompletion.findUnique({
    where: {
      userId_taskId_cadence_periodKey: await getCurrentPeriod(userId, taskId),
    },
  });

  if (completion) {
    await db.taskCompletion.delete({ where: { id: completion.id } });
  }
}

async function findOwnedCompletion(userId: string, id: string) {
  const completion = await db.taskCompletion.findFirst({ where: { id, userId } });

  if (!completion) {
    throw new ApiError(404, "Activity Log entry not found.");
  }

  return completion;
}

export async function updateCompletionNote(
  userId: string,
  id: string,
  note: string | null,
) {
  const completion = await findOwnedCompletion(userId, id);

  return db.taskCompletion.update({
    where: { id: completion.id },
    data: { note },
  });
}

export async function deleteCompletion(userId: string, id: string) {
  const completion = await findOwnedCompletion(userId, id);

  await db.taskCompletion.delete({ where: { id: completion.id } });
}
