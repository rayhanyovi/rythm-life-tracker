import { type TaskCadence, TaskKind } from "@prisma/client";

const CREATED_AT = new Date("2026-01-01T00:00:00.000Z");

export const healthAttribute = {
  createdAt: CREATED_AT,
  id: "attr-health",
  name: "Health",
  sortOrder: 0,
  userId: "user-1",
};

/** A recurring task when given a cadence, a to-do otherwise. */
export function buildTask(
  id: string,
  cadence: TaskCadence | null,
  overrides: { dueDate?: Date; title?: string } = {},
) {
  return {
    attribute: healthAttribute,
    attributeId: healthAttribute.id,
    cadence,
    createdAt: CREATED_AT,
    description: null,
    dueDate: null,
    habitMode: null,
    id,
    isActive: true,
    projectId: null,
    taskKind: cadence ? TaskKind.RECURRING : TaskKind.TODO,
    title: id,
    updatedAt: CREATED_AT,
    userId: healthAttribute.userId,
    ...overrides,
  };
}

export function buildCompletion(
  taskId: string,
  cadence: TaskCadence,
  periodKey: string,
  completedAt: string,
) {
  const date = new Date(completedAt);

  return {
    cadence,
    completedAt: date,
    createdAt: date,
    id: `completion-${taskId}-${periodKey}`,
    note: "Done early",
    periodKey,
    taskId,
    userId: healthAttribute.userId,
  };
}
