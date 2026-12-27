import { authedRoute, readBody } from "@/lib/http";
import { deleteTask, getTask, updateTask } from "@/lib/tasks";
import { updateTaskSchema } from "@/lib/validators/task";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = authedRoute(async ({ id, userId }) => ({
  task: await getTask(userId, id),
}));

export const PATCH = authedRoute(async ({ id, request, userId }) => ({
  task: await updateTask(userId, id, await readBody(request, updateTaskSchema)),
}));

export const DELETE = authedRoute(({ id, userId }) => deleteTask(userId, id));
